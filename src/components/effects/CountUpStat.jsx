import { useInView } from 'framer-motion';
import { useRef } from 'react';
import CountUp from 'react-countup';

const CountUpStat = ({ end, suffix = '', prefix = '', label, duration = 2.5 }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });

  return (
    <div ref={ref} className="text-center">
      <div className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
        {inView ? (
          <CountUp end={end} duration={duration} suffix={suffix} prefix={prefix} separator="," />
        ) : (
          '0'
        )}
      </div>
      <p className="mt-2 text-sm font-medium text-text-muted">{label}</p>
    </div>
  );
};

export default CountUpStat;
