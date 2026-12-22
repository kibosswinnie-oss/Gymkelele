import { cn } from "@/lib/cn";

type ImgProps = {
  src: string;
  alt: string;
  className?: string;
  /** Stretch to fill the nearest positioned parent. */
  fill?: boolean;
  sizes?: string;
  preload?: boolean;
  priority?: boolean;
  /** Accepted for parity with the previous markup; ignored here. */
  placeholder?: string;
  blurDataURL?: string;
  blur?: string;
};

/**
 * Small wrapper around a plain <img>.
 * Images load lazily unless they are above the fold.
 */
export default function Img({ src, alt, className, fill, preload, priority }: ImgProps) {
  const eager = Boolean(preload || priority);

  return (
    <img
      src={src}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={eager ? "high" : "auto"}
      className={cn(fill && "absolute inset-0 h-full w-full object-cover", className)}
    />
  );
}
