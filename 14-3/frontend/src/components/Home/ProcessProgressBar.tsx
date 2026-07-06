import { motion } from 'framer-motion'

interface ProcessProgressBarProps {
  progress: number
}

const ProcessProgressBar = ({ progress }: ProcessProgressBarProps) => {
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
      <motion.div
        className="h-full rounded-full bg-black dark:bg-white"
        initial={false}
        animate={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
        transition={{ duration: 0.3 }}
      />
    </div>
  )
}

export default ProcessProgressBar
