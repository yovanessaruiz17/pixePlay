import React from 'react';
import { Card } from '../ui/Card';
import { Skeleton } from '../ui/Skeleton';

export const GameCardSkeleton: React.FC = () => {
  return (
    <Card className="flex flex-col justify-between p-5 space-y-4">
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <Skeleton className="w-14 h-14 rounded-2xl" />
          <div className="flex items-center gap-1.5">
            <Skeleton className="w-16 h-6 rounded-lg" />
            <Skeleton className="w-8 h-8 rounded-xl" />
          </div>
        </div>

        <div className="space-y-1.5 pt-1">
          <Skeleton className="w-3/4 h-5 rounded-md" />
          <Skeleton className="w-full h-4 rounded-md" />
          <Skeleton className="w-5/6 h-4 rounded-md" />
        </div>
      </div>

      <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between">
        <Skeleton className="w-24 h-4 rounded-md" />
        <Skeleton className="w-20 h-8 rounded-xl" />
      </div>
    </Card>
  );
};
