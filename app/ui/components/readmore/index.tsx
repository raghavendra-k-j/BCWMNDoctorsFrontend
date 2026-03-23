import { useState, useRef, useLayoutEffect } from 'react';

interface ReadMoreProps {
  children?: string | null;
  lines?: number;
  showMoreText?: string;
  showLessText?: string;
}

export const ReadMore: React.FC<ReadMoreProps> = ({
  children,
  lines = 2,
  showMoreText = 'Show more',
  showLessText = 'Show less',
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isTruncated, setIsTruncated] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;

    const { offsetHeight, scrollHeight } = element;
    setIsTruncated(scrollHeight > offsetHeight);
  }, [children, lines]);

  return (
    <div className="space-y-2">
      <div
        ref={ref}
        className={`${!isExpanded ? `line-clamp-${lines}` : ''} transition-all`}
      >
        {children}
      </div>
      {isTruncated && (
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="text-primary-600 hover:text-primary-800 text-sm font-medium cursor-pointer"
        >
          {isExpanded ? showLessText : showMoreText}
        </button>
      )}
    </div>
  );
};
