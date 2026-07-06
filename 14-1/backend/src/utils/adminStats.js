import { getCreditPack } from '../constants/creditPacks.js'

const TREND_DAYS = 7
const TIMEZONE = 'Asia/Seoul'

function getSeoulDateKey(date = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TIMEZONE }).format(date)
}

function buildDateKeys(days) {
  const keys = []
  const now = new Date()

  for (let i = days - 1; i >= 0; i -= 1) {
    const date = new Date(now.getTime() - i * 86400000)
    keys.push(getSeoulDateKey(date))
  }

  return keys
}

function seoulMidnightUtc(ymd) {
  const [year, month, day] = ymd.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day) - 9 * 60 * 60 * 1000)
}

async function aggregateDailyCounts(Model, dateField, match, trendStartUtc) {
  const rows = await Model.aggregate([
    { $match: { ...match, [dateField]: { $gte: trendStartUtc } } },
    {
      $group: {
        _id: {
          $dateToString: {
            format: '%Y-%m-%d',
            date: `$${dateField}`,
            timezone: TIMEZONE,
          },
        },
        count: { $sum: 1 },
      },
    },
  ])

  return Object.fromEntries(rows.map((row) => [row._id, row.count]))
}

async function aggregateDailyPaymentStats(Payment, trendStartUtc) {
  const rows = await Payment.aggregate([
    { $match: { status: 'paid', paidAt: { $gte: trendStartUtc } } },
    {
      $group: {
        _id: {
          $dateToString: {
            format: '%Y-%m-%d',
            date: '$paidAt',
            timezone: TIMEZONE,
          },
        },
        count: { $sum: 1 },
        revenue: { $sum: '$amount' },
      },
    },
  ])

  const countMap = {}
  const revenueMap = {}

  for (const row of rows) {
    countMap[row._id] = row.count
    revenueMap[row._id] = row.revenue
  }

  return { countMap, revenueMap }
}

export async function buildAdminStats({ User, Memo, Upload, Payment }) {
  const dateKeys = buildDateKeys(TREND_DAYS)
  const trendStartUtc = seoulMidnightUtc(dateKeys[0])

  const [
    users,
    memos,
    uploads,
    payments,
    revenueAgg,
    newUsersThisWeek,
    userTrendMap,
    memoTrendMap,
    uploadTrendMap,
    paymentTrend,
    packDistributionRaw,
    recentUsers,
    recentPaymentsRaw,
  ] = await Promise.all([
    User.countDocuments(),
    Memo.countDocuments(),
    Upload.countDocuments(),
    Payment.countDocuments({ status: 'paid' }),
    Payment.aggregate([
      { $match: { status: 'paid' } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]),
    User.countDocuments({ createdAt: { $gte: trendStartUtc } }),
    aggregateDailyCounts(User, 'createdAt', {}, trendStartUtc),
    aggregateDailyCounts(Memo, 'createdAt', {}, trendStartUtc),
    aggregateDailyCounts(Upload, 'createdAt', {}, trendStartUtc),
    aggregateDailyPaymentStats(Payment, trendStartUtc),
    Payment.aggregate([
      { $match: { status: 'paid' } },
      {
        $group: {
          _id: '$packId',
          count: { $sum: 1 },
          revenue: { $sum: '$amount' },
        },
      },
      { $sort: { count: -1 } },
    ]),
    User.find().sort({ createdAt: -1 }).limit(5).select('name email createdAt').lean(),
    Payment.aggregate([
      { $match: { status: 'paid' } },
      { $sort: { paidAt: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'users',
          localField: 'user',
          foreignField: '_id',
          as: 'userDoc',
        },
      },
      { $unwind: { path: '$userDoc', preserveNullAndEmptyArrays: true } },
    ]),
  ])

  const revenue = revenueAgg[0]?.total ?? 0
  const { countMap: paymentTrendMap, revenueMap: paymentRevenueMap } = paymentTrend

  const dailyTrend = dateKeys.map((date) => ({
    date,
    users: userTrendMap[date] ?? 0,
    memos: memoTrendMap[date] ?? 0,
    uploads: uploadTrendMap[date] ?? 0,
    payments: paymentTrendMap[date] ?? 0,
    revenue: paymentRevenueMap[date] ?? 0,
  }))

  const packDistribution = packDistributionRaw.map((row) => ({
    packId: row._id,
    count: row.count,
    revenue: row.revenue,
  }))

  const recentUsersFormatted = recentUsers.map((user) => ({
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    createdAt: user.createdAt.toISOString(),
  }))

  const recentPayments = recentPaymentsRaw.map((payment) => {
    const pack = getCreditPack(payment.packId)

    return {
      id: payment._id.toString(),
      paymentId: payment.paymentId,
      packId: payment.packId,
      packLabel: pack?.label ?? payment.packId,
      amount: payment.amount,
      orderName: payment.orderName,
      paidAt: payment.paidAt ? new Date(payment.paidAt).toISOString() : null,
      userName: payment.userDoc?.name ?? null,
      userEmail: payment.userDoc?.email ?? null,
      userId: payment.user?.toString() ?? null,
    }
  })

  return {
    summary: {
      users,
      memos,
      uploads,
      payments,
      revenue,
      newUsersThisWeek,
    },
    dailyTrend,
    packDistribution,
    recentUsers: recentUsersFormatted,
    recentPayments,
  }
}
