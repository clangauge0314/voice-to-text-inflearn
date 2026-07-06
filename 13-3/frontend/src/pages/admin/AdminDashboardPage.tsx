import { useAdminAuthStore } from '../../stores/adminAuthStore'

const AdminDashboardPage = () => {
  const admin = useAdminAuthStore((state) => state.admin)

  return (
    <div className="rounded-lg border border-black/10 bg-white p-8">
      <h1 className="text-2xl font-semibold text-black">관리자 대시보드</h1>
      {admin ? (
        <p className="mt-2 text-sm text-black/60">
          {admin.name} ({admin.email})
        </p>
      ) : null}
      <p className="mt-6 text-sm text-black/45">통계·차트는 다음 단계에서 구현됩니다.</p>
    </div>
  )
}

export default AdminDashboardPage
