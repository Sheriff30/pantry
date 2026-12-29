import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';
import type { Dish, Look } from '@/lib/street';

/** The same scatter every time: a place on the plate for each thing, from its number. */
const at = (index: number, reach: number, turn = 0) => {
  const angle = index * 2.4 + turn;
  const far = reach * Math.sqrt((index + 0.6) / 9);
  return [Number((100 + Math.cos(angle) * far).toFixed(1)), Number((100 + Math.sin(angle) * far).toFixed(1))] as const;
};
const many = (count: number, draw: (index: number) => ReactNode) =>
  Array.from({ length: count }, (_, index) => <g key={index}>{draw(index)}</g>);
const leaf = (x: number, y: number, turn: number, color: string, size = 1) => (
  <path
    d="M0 -13C9 -7 9 7 0 13C-9 7 -9 -7 0 -13z"
    fill={color}
    transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`}
  />
);

const DRAWN: Record<Look, (a: string, b: string, c: string) => ReactNode> = {
  balls: (a, b, c) => (
    <>
      {many(6, (i) => leaf(100 + Math.cos(i * 1.05) * 52, 100 + Math.sin(i * 1.05) * 52, i * 60 + 90, c, 1.3))}
      {many(6, (i) => (
        <circle
          cx={100 + (i ? Math.cos(i * 1.257) * 31 : 0)}
          cy={100 + (i ? Math.sin(i * 1.257) * 31 : 0)}
          r="17"
          fill={a}
          stroke={b}
          strokeWidth="3"
          strokeDasharray="4 7"
        />
      ))}
    </>
  ),
  wrap: (a, b, c) => (
    <g transform="rotate(-28 100 100)">
      <rect x="42" y="76" width="116" height="48" rx="24" fill={b} />
      <path d="M118 76h16a24 24 0 0 1 0 48h-16z" fill={a} />
      <circle cx="136" cy="92" r="7" fill={c} />
      <circle cx="146" cy="106" r="6" fill="#fffaf0" />
      <circle cx="130" cy="110" r="6" fill="#5b8c1a" />
      <path d="M58 84l40 32M74 78l36 30M52 98l26 22" stroke="#2b1a0c" strokeOpacity="0.16" strokeWidth="4" />
    </g>
  ),
  salad: (a, b, c) => (
    <>
      {many(16, (i) => leaf(...at(i, 44), i * 47, a, 1.5))}
      {many(7, (i) => (
        <circle cx={at(i, 48, 1)[0]} cy={at(i, 48, 1)[1]} r="7.5" fill={b} />
      ))}
      {many(8, (i) => (
        <rect
          x={at(i, 46, 2.2)[0] - 5}
          y={at(i, 46, 2.2)[1] - 5}
          width="10"
          height="10"
          rx="2"
          fill={c}
          transform={`rotate(${i * 31} ${at(i, 46, 2.2).join(' ')})`}
        />
      ))}
    </>
  ),
  soup: (a, b, c) => (
    <>
      <circle cx="100" cy="100" r="58" fill={a} />
      <path
        d="M66 100c0-22 34-32 52-16s4 46-18 40-14-26 0-24"
        fill="none"
        stroke={b}
        strokeWidth="7"
        strokeLinecap="round"
      />
      {many(5, (i) => leaf(at(i + 3, 46, 0.7)[0], at(i + 3, 46, 0.7)[1], i * 70, c, 0.6))}
    </>
  ),
  skewers: (a, b, c) =>
    many(3, (row) => (
      <g transform={`rotate(-24 100 100) translate(0 ${row * 32 - 32})`}>
        <path d="M34 100h132" stroke="#c9a86a" strokeWidth="4" strokeLinecap="round" />
        {many(5, (i) => (
          <rect x={50 + i * 21} y="88" width="18" height="24" rx="7" fill={[a, c, b][(i + row) % 3]} />
        ))}
      </g>
    )),
  pizza: (a, b, c) => (
    <>
      <circle cx="100" cy="100" r="68" fill="#d99a4a" />
      <circle cx="100" cy="100" r="58" fill={a} />
      {many(9, (i) => (
        <circle cx={at(i, 48)[0]} cy={at(i, 48)[1]} r={9 + (i % 3) * 2} fill={b} />
      ))}
      {many(6, (i) => leaf(at(i, 44, 1.3)[0], at(i, 44, 1.3)[1], i * 55, c, 0.8))}
      <path d="M100 32v136M41 66l118 68M41 134l118-68" stroke="#2b1a0c" strokeOpacity="0.16" strokeWidth="2.5" />
    </>
  ),
  cake: (a, b, c) => (
    <g transform="rotate(18 100 100)">
      <path d="M56 64l96 22v44l-96-22z" fill={b} />
      <path d="M56 64l96 22v13L56 77z" fill={a} />
      <path d="M56 90l96 22v7L56 97z" fill={c} />
      <path d="M56 64l54-16 42 38z" fill={a} />
      <circle cx="104" cy="66" r="7" fill={c} />
    </g>
  ),
  noodles: (a, b, c) => (
    <>
      <circle cx="100" cy="100" r="60" fill={a} />
      {many(6, (i) => (
        <path
          d={`M${50 + i * 4} ${78 + i * 9}q25 -26 50 0t50 -4`}
          fill="none"
          stroke={i % 2 ? '#fff3d6' : '#f3dda0'}
          strokeWidth="6"
          strokeLinecap="round"
        />
      ))}
      {many(6, (i) => (
        <rect
          x={at(i, 42, 0.4)[0] - 3}
          y={at(i, 42, 0.4)[1] - 11}
          width="6"
          height="22"
          rx="3"
          fill={i % 2 ? b : c}
          transform={`rotate(${i * 52} ${at(i, 42, 0.4).join(' ')})`}
        />
      ))}
      <path d="M126 30l34 92M138 26l28 94" stroke="#7a3b1d" strokeWidth="5" strokeLinecap="round" />
    </>
  ),
  dumplings: (a, b, c) => (
    <>
      {many(7, (i) => {
        const [x, y] = i ? [100 + Math.cos(i * 1.047) * 38, 100 + Math.sin(i * 1.047) * 38] : [100, 100];
        return (
          <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${i * 60})`}>
            <path d="M-19 5a19 16 0 0 1 38 0q-19 9-38 0z" fill={a} stroke={b} strokeWidth="2.5" />
            <path d="M-9 -6l3 7M0 -10v8M9 -6l-3 7" stroke={b} strokeWidth="2.5" strokeLinecap="round" />
          </g>
        );
      })}
      {many(5, (i) => leaf(at(i + 4, 60, 1.9)[0], at(i + 4, 60, 1.9)[1], i * 40, c, 0.5))}
    </>
  ),
  rice: (a, b, c) => (
    <>
      <circle cx="100" cy="100" r="58" fill="#fbf1d8" />
      {many(40, (i) => (
        <rect
          x={at(i, 26)[0] - 5}
          y={at(i, 26)[1] - 2}
          width="10"
          height="4.5"
          rx="2.2"
          fill={[a, '#e9d3a0', b][i % 3]}
          transform={`rotate(${i * 37} ${at(i, 26).join(' ')})`}
        />
      ))}
      <path d="M72 96c6-20 50-24 58-2 6 18-16 32-32 28s-32-8-26-26z" fill={b} />
      {many(7, (i) => (
        <path
          d="M-9 0a9 6 0 0 1 18 0"
          fill="none"
          stroke={c}
          strokeWidth="4"
          strokeLinecap="round"
          transform={`translate(${at(i, 24).join(' ')}) rotate(${i * 50})`}
        />
      ))}
    </>
  ),
  rolls: (a, b, c) =>
    many(7, (i) => {
      const [x, y] = i ? [100 + Math.cos(i * 1.047) * 38, 100 + Math.sin(i * 1.047) * 38] : [100, 100];
      return (
        <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${i * 25})`}>
          <circle r="18" fill={a} />
          <path
            d="M-10 2a10 10 0 1 1 10 10a7 7 0 0 1-3-13"
            fill="none"
            stroke={i % 2 ? b : c}
            strokeWidth="4"
            strokeLinecap="round"
          />
        </g>
      );
    }),
  curry: (a, b, c) => (
    <>
      <path d="M42 100a58 58 0 0 1 116 0q-29 16-58 0t-58 0z" fill="#fbf1d8" />
      <path d="M42 100a58 58 0 0 0 116 0q-29 16-58 0t-58 0z" fill={a} />
      {many(5, (i) => (
        <rect
          x={64 + i * 15}
          y={118 + (i % 2) * 12}
          width="14"
          height="13"
          rx="4"
          fill={b}
          transform={`rotate(${i * 23} ${70 + i * 15} 124)`}
        />
      ))}
      {many(5, (i) => leaf(62 + i * 19, 84 - (i % 2) * 16, i * 50, c, 0.65))}
    </>
  ),
  bread: (a, b, c) => (
    <g transform="rotate(-20 100 100)">
      <ellipse cx="100" cy="100" rx="66" ry="44" fill={b} />
      <ellipse cx="100" cy="96" rx="60" ry="37" fill={a} />
      {many(4, (i) => (
        <path d={`M${66 + i * 20} 76q10 20 0 40`} stroke={b} strokeWidth="5" fill="none" strokeLinecap="round" />
      ))}
      {many(10, (i) => (
        <ellipse cx={at(i, 46)[0]} cy={96 + (at(i, 46)[1] - 100) * 0.55} rx="4" ry="2.5" fill={c} />
      ))}
    </g>
  ),
};

/** A dish, seen from above. */
export const Plate = ({ dish, className }: { dish: Pick<Dish, 'look' | 'colors'>; className?: string }) => {
  const [a = '#c98a3c', b = '#fff3d6', c = '#5b8c1a'] = dish.colors;
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" className={cn('plate-spin block', className)}>
      <circle cx="100" cy="104" r="92" fill="#2b1a0c" opacity="0.14" />
      <circle cx="100" cy="100" r="92" fill="#fffdf6" />
      <circle cx="100" cy="100" r="72" fill="#f3efe0" />
      {DRAWN[dish.look](a, b, c)}
    </svg>
  );
};
