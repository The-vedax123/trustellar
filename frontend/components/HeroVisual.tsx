'use client';

import { ShieldCheck, Fingerprint, Building2, Users, Target, BadgeCheck } from 'lucide-react';

const orbitNodes = [
  { icon: Fingerprint, label: 'Humanity', delay: '0s', radius: 150 },
  { icon: BadgeCheck, label: 'KYC', delay: '-2s', radius: 150 },
  { icon: Building2, label: 'Business', delay: '-4s', radius: 150 },
  { icon: Users, label: 'Relationship', delay: '-6s', radius: 150 },
  { icon: Target, label: 'Intent', delay: '-8s', radius: 150 },
  { icon: ShieldCheck, label: 'Proof', delay: '-10s', radius: 150 },
];

export function HeroVisual() {
  return (
    <div className="relative mx-auto flex h-[420px] w-full max-w-[420px] items-center justify-center">
      {/* Glow backdrop */}
      <div className="absolute inset-0 animate-pulse-glow rounded-full bg-radial-glow" />

      {/* Concentric rings */}
      <div className="absolute h-[300px] w-[300px] animate-spin-slower rounded-full border border-stellar-500/20" />
      <div className="absolute h-[220px] w-[220px] animate-spin-slow rounded-full border border-stellar-500/25" />
      <div className="absolute h-[360px] w-[360px] rounded-full border border-stellar-500/10" />

      {/* Orbiting credential nodes */}
      {orbitNodes.map((node, i) => {
        const Icon = node.icon;
        return (
          <div
            key={node.label}
            className="absolute"
            style={
              {
                '--orbit-radius': `${node.radius}px`,
                animation: `orbit 16s linear infinite`,
                animationDelay: node.delay,
              } as React.CSSProperties
            }
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-stellar-400/30 bg-[rgb(var(--card))] shadow-glow">
              <Icon className="h-5 w-5 text-stellar-500" />
            </div>
          </div>
        );
      })}

      {/* Central identity core */}
      <div className="relative z-10 flex h-32 w-32 animate-float items-center justify-center rounded-3xl border border-stellar-400/40 bg-gradient-to-br from-stellar-600 to-stellar-800 shadow-glow-lg">
        <div className="absolute inset-0 rounded-3xl bg-grid-pattern bg-[size:16px_16px] opacity-20" />
        <ShieldCheck className="relative h-14 w-14 text-white" />
      </div>
    </div>
  );
}
