import { motion } from 'framer-motion'
import FileUploadZone from '../components/Home/FileUploadZone'
import HomeHero from '../components/Home/HomeHero'
import RecentMemosSection from '../components/Home/RecentMemosSection'
import UsageProgress from '../components/Home/UsageProgress'

const HomePage = () => {
  return (
    <motion.div
      className="w-full px-10 py-12 text-left text-[1.0625rem] leading-relaxed md:px-16 md:py-14 lg:px-20 lg:py-16"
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
