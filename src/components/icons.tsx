import type { SVGProps } from 'react';

export function BioMinaLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M11 20A7 7 0 0 1 4 13a7 7 0 0 1 7-7h1" />
      <path d="M13 4A7 7 0 0 1 20 11a7 7 0 0 1-7 7h-1" />
      <path d="m12 12-2-2" />
      <path d="m14 14 2 2" />
    </svg>
  );
}
