import { Outlet } from 'react-router-dom';
import FloatingBlobs from '../components/effects/FloatingBlobs';

const AuthLayout = () => (
  <div className="relative flex min-h-screen bg-bg-deep">
    <FloatingBlobs />
    <div className="relative hidden w-1/2 flex-col justify-center p-12 lg:flex">
      <div className="max-w-md">
        <div className="mb-8 flex h-16 w-16 items-center justify-center rounded-2xl gradient-primary text-2xl font-bold text-white shadow-xl shadow-primary/30">CP</div>
        <h1 className="text-4xl font-bold text-white">CHOREPLAY</h1>
        <p className="mt-4 text-lg text-text-muted">
          Turn household chores into adventures. Earn points, unlock badges, build responsibility.
        </p>
        <div className="mt-10 grid grid-cols-3 gap-4">
          {[
            { label: 'Tasks Done', value: '10K+' },
            { label: 'Families', value: '500+' },
            { label: 'Badges', value: '25K+' },
          ].map((stat) => (
            <div key={stat.label} className="glass rounded-2xl p-4">
              <p className="text-2xl font-bold text-white">{stat.value}</p>
              <p className="text-xs text-text-muted">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
    <div className="relative flex w-full items-center justify-center p-6 lg:w-1/2">
      <div className="w-full max-w-md">
        <Outlet />
      </div>
    </div>
  </div>
);

export default AuthLayout;
