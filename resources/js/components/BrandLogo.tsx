import { Link } from "@inertiajs/react";
import { useTranslation } from "../lib/i18n";

type BrandLogoProps = {
    href?: string;
    variant?: "mark" | "wordmark" | "dark";
    className?: string;
};

export function BrandLogo({
    href = "/",
    variant = "wordmark",
    className = "",
}: BrandLogoProps) {
    const { t } = useTranslation();
    const asset =
        variant === "mark"
            ? "/brand/codexa-mark.svg"
            : variant === "dark"
              ? "/brand/codexa-wordmark-dark.svg"
              : "/brand/codexa-wordmark.svg";
    const width = variant === "mark" ? 42 : 174;
    const image = (
        <img
            src={asset}
            width={width}
            alt={href ? "" : "Codexa MM — Learn. Build. Innovate."}
            className={`block h-auto ${className}`}
        />
    );

    return href ? (
        <Link href={href} aria-label={t("nav.home")} className="inline-block rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500">
            {image}
        </Link>
    ) : (
        image
    );
}
