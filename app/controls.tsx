import { useEffect, useRef, type CSSProperties, type ReactNode, type RefObject } from 'react';
import {
  Activity,
  Bone,
  BicepsFlexed,
  Brain,
  CircleDot,
  CircuitBoard,
  Dna,
  Droplets,
  Ear,
  HeartPulse,
  Leaf,
  Network,
  Orbit,
  PersonStanding,
  Shield,
  VenetianMask,
  Waypoints,
  X,
  type LucideIcon,
} from 'lucide-react';
import type { SystemId, View } from './anatomy';
import type { Language } from './i18n';

export function IconButton({
  title,
  children,
  onClick,
  active,
  disabled,
  className = '',
  label,
}: {
  title: string;
  children: ReactNode;
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
  className?: string;
  label?: string;
}) {
  return (
    <button
      type="button"
      className={`icon-button ${className}`}
      title={title}
      aria-label={label || title}
      onClick={onClick}
      disabled={disabled}
      aria-pressed={active}
    >
      {children}
    </button>
  );
}

export function Modal({
  label,
  onClose,
  children,
  kind = '',
}: {
  label: string;
  onClose: () => void;
  children: ReactNode;
  kind?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    const focus = el.querySelector<HTMLElement>('[data-autofocus]');
    focus?.focus();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={label}
      className={`modal ${kind}`}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="dialog-inner">{children}</div>
    </dialog>
  );
}
export function Close({ onClick, label = 'Close' }: { onClick: () => void; label?: string }) {
  return (
    <IconButton title={label} onClick={onClick} className="close">
      <X />
    </IconButton>
  );
}

const symbols: Record<SystemId, [LucideIcon, string]> = {
  skeletal: [Bone, '#95754f'],
  muscular: [BicepsFlexed, '#b6523b'],
  cardiac: [HeartPulse, '#b44642'],
  respiratory: [Leaf, '#a96575'],
  nervous: [Network, '#a47f2d'],
  brain: [Brain, '#716397'],
  arterial: [Waypoints, '#c45642'],
  venous: [Waypoints, '#4f74a2'],
  urinary: [Droplets, '#8f6848'],
  digestive: [Orbit, '#a06239'],
  reproductive: [CircleDot, '#9e5868'],
  sensory: [Ear, '#45847b'],
  lymphatic: [Shield, '#5e8560'],
  endocrine: [Dna, '#856395'],
  integumentary: [PersonStanding, '#996444'],
  connective: [CircuitBoard, '#72858e'],
  pregnancy: [Activity, '#a95a6c'],
  borrowed: [Bone, '#6e7e96'],
  'donor-muscle': [BicepsFlexed, '#ac6a5f'],
};
const organPath: Partial<Record<SystemId, string>> = {
  respiratory:
    'M10 8C9 6 8 6 7 7 4 10 2 14 2 19c0 2 1 2 3 2l4-1q1-.3 1-3zM14 8c1-2 2-2 3-1 3 3 5 7 5 12 0 2-1 2-3 2l-4-1q-1-.3-1-3zM12 3v8m-5 4 5-4 5 4',
  urinary:
    'M8 5C3 4 1 10 2 15c1 4 5 4 6 1 1-2-2-4 0-6 3-2 3-4 0-5zM16 5c5-1 7 5 6 10-1 4-5 4-6 1-1-2 2-4 0-6-3-2-3-4 0-5zM8 11q3 0 3 4v6m5-10q-3 0-3 4v6',
  digestive:
    'M10 3v4c0 2-1 6 3 6 2 0-1-6 4-7 5-1 7 10 1 13-5 3-8-2-11-1-2 0-2 2-2 3H2c0-5 2-7 6-7-2-4-1-7-1-11',
  arterial: 'M10 2v5l-3 3H4v4l5-1 3-2 3 2 5 1v-4h-3l-3-3V2M7 14v7m10-7v7',
  venous: 'M12 21v-9m0 4 5-4 2-6m-7 6-4-2-4-7m4 7-5 3m14-1 4 2m-9-2 1-9',
  reproductive:
    'M4 6C2 4 1 9 4 10c2 1 2-4 4-2l2 4v6m10-12c2-2 3 3 0 4-2 1-2-4-4-2l-2 4v6M7 7q5-3 10 0m-8 4q3 2 6 0M10 18h4',
};
export function SystemGlyph({ id }: { id: SystemId }) {
  const [Glyph, color] = symbols[id] ?? [VenetianMask, '#697471'];
  const path = organPath[id];
  return (
    <span className="system-glyph" style={{ '--glyph': color } as CSSProperties}>
      {path ? (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <path d={path} />
        </svg>
      ) : (
        <Glyph />
      )}
    </span>
  );
}

export function ViewCube({
  inner,
  language,
  onView,
  disabled,
}: {
  inner: RefObject<HTMLDivElement | null>;
  language: Language;
  onView: (v: View, angle?: number) => void;
  disabled: boolean;
}) {
  const ar = language === 'ar';
  return (
    <div className="cube-space" dir="ltr" aria-label={ar ? 'اتجاه الجسم' : 'Anatomical orientation'}>
      <div className="view-cube" ref={inner}>
        {(
          [
            ['A', 'front', 0, ar ? 'أمامي' : 'Anterior'],
            ['L', 'side', 90, ar ? 'أيسر' : 'Patient left'],
            ['P', 'back', 180, ar ? 'خلفي' : 'Posterior'],
            ['R', 'side', -90, ar ? 'أيمن' : 'Patient right'],
          ] as const
        ).map(([letter, v, a, name]) => (
          <button
            key={letter}
            style={{ transform: `rotateY(${a}deg) translateZ(var(--half))` }}
            aria-label={name}
            title={name}
            onClick={() => onView(v, a)}
            disabled={disabled}
          >
            {letter}
          </button>
        ))}
        <button
          style={{ transform: 'rotateX(90deg) translateZ(var(--half))' }}
          title={ar ? 'علوي' : 'Superior'}
          aria-label={ar ? 'علوي' : 'Superior'}
          disabled={disabled}
          onClick={() => onView('superior')}
        >
          S
        </button>
        <button
          style={{ transform: 'rotateX(-90deg) translateZ(var(--half))' }}
          title={ar ? 'سفلي' : 'Inferior'}
          aria-label={ar ? 'سفلي' : 'Inferior'}
          disabled={disabled}
          onClick={() => onView('inferior')}
        >
          I
        </button>
      </div>
    </div>
  );
}
