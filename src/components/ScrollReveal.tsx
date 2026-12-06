import type { ComponentPropsWithoutRef } from "react";
import { useInView } from "@/hooks/use-in-view";

type ScrollRevealProps = ComponentPropsWithoutRef<"div"> & {
  delay?: number;
};

const ScrollReveal = ({ className, delay = 0, style, ...props }: ScrollRevealProps) => {
  const [ref, isInView] = useInView<HTMLDivElement>({
    threshold: 0.08,
    rootMargin: "0px 0px -32px 0px",
    triggerOnce: true,
  });

  return (
    <div
      ref={ref}
      className={`transition-[opacity,transform] duration-700 ease-out motion-reduce:transition-none motion-reduce:translate-y-0 motion-reduce:opacity-100 ${isInView ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"} ${className || ""}`}
      style={{ ...style, ...(delay ? { transitionDelay: `${delay}ms` } : {}) }}
      {...props}
    />
  );
};

export default ScrollReveal;