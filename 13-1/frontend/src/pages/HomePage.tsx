import { motion } from 'framer-motion'
import FileUploadZone from '../components/Home/FileUploadZone'
import HomeHero from '../components/Home/HomeHero'
import RecentMemosSection from '../components/Home/RecentMemosSection'
import UsageProgress from '../components/Home/UsageProgress'

const HomePage = () => {
  return (
    <motion.div
      className="h-full w-full overflow-y-auto px-10 pt-12 pb-16 text-left text-[1.0625rem] leading-relaxed md:px-16 md:pt-14 md:pb-20 lg:px-20 lg:pt-16 lg:pb-24"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      <HomeHero />
      <FileUploadZone />
      <UsageProgress />
      <RecentMemosSection />
    </motion.div>
  )
}

export default HomePage
