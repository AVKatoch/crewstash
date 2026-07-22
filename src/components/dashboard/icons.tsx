import type * as React from "react";

type IconProps = React.SVGProps<SVGSVGElement>;

function base(children: React.ReactNode, props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

export function HomeIcon(props: IconProps) {
  return base(
    <>
      <path d="M3 11.5 12 4l9 7.5" />
      <path d="M5 10v10h14V10" />
    </>,
    props,
  );
}

export function ChartIcon(props: IconProps) {
  return base(<path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />, props);
}

export function LayersIcon(props: IconProps) {
  return base(
    <>
      <path d="m12 3 8 4-8 4-8-4z" />
      <path d="m4 12 8 4 8-4" />
      <path d="m4 16 8 4 8-4" />
    </>,
    props,
  );
}

export function PlayIcon(props: IconProps) {
  return base(
    <path d="M6 4v16l14-8z" fill="currentColor" stroke="none" />,
    props,
  );
}

export function BarsIcon(props: IconProps) {
  return base(
    <>
      <rect x="4" y="12" width="4" height="8" />
      <rect x="10" y="7" width="4" height="13" />
      <rect x="16" y="3" width="4" height="17" />
    </>,
    props,
  );
}

export function GearIcon(props: IconProps) {
  return base(
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1" />
    </>,
    props,
  );
}

export function MenuIcon(props: IconProps) {
  return base(<path d="M4 7h16M4 12h16M4 17h16" />, props);
}

export function CloseIcon(props: IconProps) {
  return base(<path d="M6 6l12 12M18 6 6 18" />, props);
}

export function SparkleIcon(props: IconProps) {
  return base(
    <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2 2M16 16l2 2M18 6l-2 2M8 16l-2 2" />,
    props,
  );
}

export function SendIcon(props: IconProps) {
  return base(<path d="M4 12 20 4l-6 16-3-7-7-1z" />, props);
}

export function LockIcon(props: IconProps) {
  return base(
    <>
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </>,
    props,
  );
}

export function HelpIcon(props: IconProps) {
  return base(
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 9a2.5 2.5 0 1 1 3.4 2.3c-.9.4-1.4 1-1.4 2" />
      <path d="M12 17h.01" />
    </>,
    props,
  );
}

export function ShieldIcon(props: IconProps) {
  return base(
    <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z" />,
    props,
  );
}

export function UsersIcon(props: IconProps) {
  return base(
    <>
      <circle cx="9" cy="8" r="3" />
      <path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" />
      <circle cx="17" cy="8" r="2.5" />
      <path d="M15.5 20c-.2-2.5-1.4-4.4-3-5.5" />
    </>,
    props,
  );
}

export function LightbulbIcon(props: IconProps) {
  return base(
    <path d="M9 18h6M10 22h4M12 2a6 6 0 0 0-4 10.5c.6.6 1 1.3 1 2.1V16h6v-1.4c0-.8.4-1.5 1-2.1A6 6 0 0 0 12 2z" />,
    props,
  );
}
