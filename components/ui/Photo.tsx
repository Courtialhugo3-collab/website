import Image from "next/image";

type PhotoProps = {
  src: string;
  alt: string;
  className?: string;
  aspect?: string;
  priority?: boolean;
  sizes?: string;
};

export default function Photo({
  src,
  alt,
  className = "",
  aspect = "aspect-[4/3]",
  priority = false,
  sizes = "(min-width: 768px) 50vw, 100vw",
}: PhotoProps) {
  return (
    <div className={`relative overflow-hidden ${aspect} ${className}`}>
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className="object-cover"
      />
    </div>
  );
}
