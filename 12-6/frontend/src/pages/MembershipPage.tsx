import { motion } from 'framer-motion'
import CreditPackMobileList from '../components/Membership/CreditPackMobileList'
import CreditPackTable from '../components/Membership/CreditPackTable'
import MembershipFootnote from '../components/Membership/MembershipFootnote'
import MembershipHero from '../components/Membership/MembershipHero'
import MembershipPromo from '../components/Membership/MembershipPromo'

const MembershipPage = () => {
  return (
    <motion.div
      className="h-full w-full overflow-y-auto px-10 pt-12 pb-16 text-left md:px-16 md:pt-14 md:pb-20 lg:px-20 lg:pt-16 lg:pb-24"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      <MembershipHero />
      <CreditPackTable />
      <CreditPackMobileList />
      <MembershipFootnote />
      <MembershipPromo />
    </motion.div>
  )
}

export default MembershipPage
