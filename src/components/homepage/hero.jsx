import Typewriter from "typewriter-effect";
import {motion} from "framer-motion";

export default function Hero() {
  return (
    <section className="snap-section intro-bg">
        <motion.div 
          className="hero-box"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
            <div className = 'heroContent'>
          <motion.h1
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8, duration: 1 }}
          >
            The Better Way to
          </motion.h1>
          <motion.h1
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2, duration: 1 }}
          >
            <Typewriter
              options={{
                delay: 150,
                strings: [ 
                  "Get News",
                  "Stay in Touch",
                  "Find New Perspectives",
                  "Hold Media Accountable",
                  "Be an Informed Citizen",
                ],
                autoStart: true,
                loop: true,
              }}
            />
          </motion.h1>
          </div>
        </motion.div>
      </section>
  );
}