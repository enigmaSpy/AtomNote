import type { Domain, DomainsDict } from '@shared/domain/worldline.types';
import { useId, useState } from 'react';
import { randomColor } from '../worldline/utils/randomColor';

interface DomainPickerProps {
    domains: DomainsDict;
    value: Domain | null;
    onChange: (domain: Domain | null) => void;
}

export const DomainPicker = ({ domains, value, onChange }: DomainPickerProps) => {
    const listId = useId();
    const [name, setName] = useState(value?.name ?? '');
    const [color, setColor] = useState(() => value?.color ?? randomColor());

    const findDomainByName = (query: string) =>
        Object.values(domains).find(
        domain => domain.name.toLowerCase() === query.trim().toLowerCase()
    );
    const existingDomain = findDomainByName(name);
    const handleNameChange = (nextName: string) => {
        setName(nextName);
        const normalizedName = nextName.trim();
        if (!normalizedName) {
            onChange(null);
            return;
        }
        const nextDomain = findDomainByName(normalizedName);
        onChange(
        nextDomain ?? {
            name: normalizedName,
            color,
        }
        );
    };
    const handleColorChange = (nextColor: string) => {
        setColor(nextColor);
        const normalizedName = name.trim();
        if (existingDomain || !normalizedName) return;
        onChange({
        name: normalizedName,
        color: nextColor,
        });
    };

    return (
        <>
            <input
                className="input"
                placeholder="Nazwa domeny"
                list={listId}
                value={name}
                onChange={e => handleNameChange(e.target.value)}
            />
            <datalist id={listId}>
                {Object.entries(domains).map(([id, domain]) => (
                    <option key={id} value={domain.name} />
                ))}
            </datalist>
            <input
                type="color"
                aria-label="Kolor domeny"
                value={existingDomain?.color ?? color}
                disabled={Boolean(existingDomain)}
                onChange={e => handleColorChange(e.target.value)}
            />
            {name.trim() && (
                <small>
                {existingDomain ? 'Istniejąca domena' : 'Zostanie utworzona nowa domena'}
                </small>
            )}
        </>
    );
};