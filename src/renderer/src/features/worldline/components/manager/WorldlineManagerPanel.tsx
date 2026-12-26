import React, { useEffect, useId, useRef, useState } from "react";
import { useWorldlineActions, useWorldlineStore } from "@renderer/features/worldline/store/worldlineStore";
import type { RegistryEntryView } from "@shared/domain/worldlineRegistry.types";
import type { ErrorCode } from "@shared/domain/errors.types";
import styles from "./WorldlineManagerPanel.module.css";
import type { WorldlineId } from "@shared/schemas/ids.schema";

export const WorldlineManagerPanel = () => {
    const registry = useWorldlineStore(state => state.registry);
    const worldline = useWorldlineStore(
        state => state.worldlineData?.worldline
    );

    const { openWorldline, createWorldline, importWorldline, unregisterWorldline } = useWorldlineActions();
    const [isOpen, setIsOpen] = useState(false);
    const [isCreating, setIsCreating] = useState(false);
    const [newName, setNewName] = useState('');
    const [pickedDir, setPickedDir] = useState<string | null>(null);
    const [localError, setLocalError] = useState<ErrorCode | null>(null);
    const [isBusy, setIsBusy] = useState(false);

    const containerRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const panelId = useId();

    const currentRegistry = registry.find(r => r.id === worldline?.id);
    const label = currentRegistry?.name ?? (registry.length === 0 ? "Dodaj worldline" : "Wybierz worldline");

    useEffect(() => {
        if (!isOpen || isBusy) return;
        const handleClickOutside = (e: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
                setIsOpen(false);
            }
        };
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setIsOpen(false);
                triggerRef.current?.focus();
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen, isBusy]);

    const resetForm = () => {
        setIsCreating(false);
        setNewName('');
        setPickedDir(null);
        setLocalError(null);
    };

    const handleToggle = () => {
        if (isBusy) return;
        if (!isOpen) resetForm();
        setIsOpen(!isOpen);
    };

    const runBusy = async (action: () => Promise<void>) => {
        if (isBusy) return;
        setIsBusy(true);
        setLocalError(null);

        try {
            await action();
        } catch (e) {
            console.log(e);
            setLocalError('ERR_READ_FAILED');
        } finally {
            setIsBusy(false);
        }
    };

    const handleSelect = async (entry: RegistryEntryView) => {
        if (entry.availability !== 'available') return;
        await runBusy(async () => {
            const res = await openWorldline(entry.id);
            if (res.status === 'error') {
                setLocalError(res.code);
                return;
            }
            setIsOpen(false);
        });
    };

    const handlePickParentDir = async () => {
        await runBusy(async () => {
            const picked = await window.api.helpers.pickDirectory();
            if (picked) setPickedDir(picked);
        });
    };

    const handleCreate = async (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        const name = newName.trim();
        if (!name || !pickedDir) return;

        await runBusy(async () => {
            const res = await createWorldline(pickedDir, name);
            if (res.status === 'error') {
                setLocalError(res.code);
                return;
            }
            setIsOpen(false);
        });
    };

    const handleImport = async () => {
        await runBusy(async () => {
            const picked = await window.api.helpers.pickDirectory();
            if (!picked) return;
            const res = await importWorldline(picked);
            if (res.status === 'error') {
                setLocalError(res.code);
                return;
            }
            setIsOpen(false);
        });
    };
    const handleUnregister =async(id:WorldlineId)=>{
        await runBusy(async()=>{
            const result = await unregisterWorldline(id);
            if(result.status === 'error') setLocalError(result.code);
            console.log('UNREGISTER:', id, result)
        })
    }
    return (
        <div className={styles.anchor} ref={containerRef}  data-open={isOpen}>
            <div className={styles.panel} data-open={isOpen}>
                <button
                    ref={triggerRef}
                    type="button"
                    className={styles.trigger}
                    onClick={handleToggle}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    aria-disabled={isBusy}
                    disabled={isBusy}
                >
                    <span className={styles.label}>{label}</span>
                    <span className={styles.chevron} aria-hidden="true">⌄</span>
                </button>
                <div id={panelId} className={styles.expandable} inert={!isOpen}>
                    <div className={styles.expandableInner}>
                        <div className={styles.content}>
                            <div className={styles.operations}>
                                <button type="button" onClick={() => setIsCreating(true)} className="btn btn-secondary" disabled={isBusy}>+Nowy</button>
                                <button type="button" onClick={handleImport} disabled={isBusy}>Importuj</button>
                            </div>
                            {localError && (
                                <div className="errorInfo" role="alert">{localError}</div>
                            )}
                            {isCreating && (
                                <form className={styles.createForm} onSubmit={handleCreate}>
                                    <input
                                        type="text"
                                        placeholder="Nazwa Worldline..."
                                        aria-label="Nazwa Worldline"
                                        value={newName}
                                        disabled={isBusy}
                                        className="input"
                                        onChange={(e) => setNewName(e.target.value)}
                                    />
                                    <button
                                        type="button"
                                        onClick={handlePickParentDir}
                                        disabled={isBusy}
                                        className="btn-full btn"
                                    >
                                        Wybierz folder
                                    </button>
                                    <span className={styles.path}>
                                        {pickedDir ?? "Nie wybrano ścieżki"}
                                    </span>

                                    <div className={styles.formActions}>
                                        <button type="button" onClick={resetForm} disabled={isBusy} className="btn">Anuluj</button>
                                        <button type="submit" disabled={isBusy || !newName.trim() || !pickedDir} className="btn btn-secondary">
                                            Utwórz i otwórz
                                        </button>
                                    </div>
                                </form>
                            )}
                            <div className={styles.registry}>
                                {registry.map(entry => (
                                    <div className={styles.wrapperBtn} key={entry.id}>
                                        <button
                                            type="button"
                                            className={styles.entry}
                                            data-selected={entry.id === worldline?.id}
                                            data-availability={entry.id === worldline?.id? 'active':entry.availability}
                                            disabled={isBusy || entry.availability !== 'available'}
                                            onClick={() => handleSelect(entry)}
                                        >
                                            <div className={styles.entryInfo}>
                                                <span className={styles.entryName}>{entry.name}</span>
                                                <span className={styles.entryPath}>{entry.rootPath}</span>
                                            </div>
                                            
                                            <span className={styles.availability}>
                                                {entry.id === worldline?.id &&
                                                    entry.availability === 'available' ? 'active' : entry.availability
                                                }
                                            </span>
                                            
                                        </button>
                                        <button type="button" className={styles.unlinkBtn} aria-label="Odepnij" title="Odepnij" onClick={()=>handleUnregister(entry.id)}>
                                            -
                                        </button>
                                    </div>
                                ))}
                            </div>
                            {registry.length === 0 && !isCreating && (
                                <p className={styles.empty}>
                                    Utwórz lub zaimportuj swój pierwszy worldline.
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
