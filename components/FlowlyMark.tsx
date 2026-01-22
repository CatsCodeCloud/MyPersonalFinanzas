interface FlowlyMarkProps {
  size?: number;
  className?: string;
}

export default function FlowlyMark({ size = 32, className = '' }: FlowlyMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Abstract "F" formed from a single continuous flowing stroke */}
      {/* Single path: flows upward from bottom, curves to form F with intentional geometry */}
      <path
        d="M8 24 
           C8 20 8 16 8 12
           C8 10 8.5 8.5 10 8
           C11.5 7.5 13 8 14 9.5
           C15 11 15.5 13 15 15
           C14.5 17 13 18 11.5 18.5
           L11.5 12
           L22 12
           L11.5 12
           L11.5 18.5
           L20 18.5"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}
