import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;
const IconBase = ({children, ...props}:IconProps)=>(
    <svg
        viewBox="0 0 24 24"
        width="1em"
        height='1em'
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        {...props}
    >
        {children}
    </svg>
)

export const AddElectronSVG =(props: IconProps)=>(
    <IconBase {...props}>
        <circle className="ic-entangle" cx="9" cy="15" r="5.5"/>
        <path className="ic-badge" d="M19 2.5v5M16.5 5h5"/>
        <path className="ic-body" d="M4 14h12a6 6 0 1 0-1.76 4.24" />
    </IconBase>
);


export const AddCovalentAtomSVG = (props: IconProps)=>(
    <IconBase {...props}>
        <circle className="ic-entangle" cx="8" cy="15" r="5.5" />
        <circle className="ic-entangle" cx="16" cy="15" r="5.5" />
        <circle className="ic-entangle" cx="12" cy="13.5" r="1" fill="currentColor" stroke="none" />
        <circle className="ic-entangle" cx="12" cy="16.5" r="1" fill="currentColor" stroke="none" />
        <path className="ic-badge" d="M19 2.5v5M16.5 5h5" />
    </IconBase>
);

export const AddAtomBondSVG = (props: IconProps)=>(
    <IconBase {...props}>
        <circle className="ic-entangle" cx="4" cy="15" r="3" />
        <circle className="ic-entangle" cx="20" cy="15" r="3" />
        <circle className="ic-entangle" cx="4" cy="15" r="1" fill="currentColor" stroke="none" />
        <circle className="ic-entangle" cx="20" cy="15" r="1" fill="currentColor" stroke="none" />
        <path className="ic-entangle" d="M7 15c1.7-5 3.3-5 5 0s3.3 5 5 0" />
        <path className="ic-badge" d="M19 2.5v5M16.5 5h5" />
    </IconBase>
);

export const AtomSVG = (props: IconProps) => (
    <IconBase {...props}>
        <circle className="ic-nucleus" cx="12" cy="12" r="1.25" fill="currentColor" />
        <ellipse className="ic-orbit" cx="12" cy="12" rx="10" ry="4" />
        <ellipse className="ic-orbit" cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)" />
        <ellipse className="ic-orbit" cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)" />
    </IconBase>
);
export const ElectronSVG = (props: IconProps) => (
    <IconBase {...props}>
        <circle className="ic-body" cx="12" cy="12" r="8" />
        <path className="ic-body" d="M4 14h12a6 6 0 1 0-1.76 4.24" />
    </IconBase>
);
export const DeleteSVG = (props: IconProps) => (
    <IconBase {...props}>
        <path className="ic-lid" d="M4 6.5h16M9 6.5V5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 5v1.5" />
        <path className="ic-bin" d="M6 6.5l.9 12.2a2 2 0 0 0 2 1.8h6.2a2 2 0 0 0 2-1.8L18 6.5" />
        <path className="ic-bin" d="M10 10.5v6M14 10.5v6" />
    </IconBase>
);
export const EditSVG = (props: IconProps) => (
    <IconBase {...props}>
        <path className="ic-pencil" d="M4 20l1-4.5L16 4.5a2.12 2.12 0 0 1 3 0l.5.5a2.12 2.12 0 0 1 0 3L8.5 19z" />
        <path className="ic-pencil" d="M14 6.5l3.5 3.5" />
    </IconBase>
);