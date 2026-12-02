import { useRef, useState, type ChangeEvent, type ComponentPropsWithRef, type MouseEvent } from "react";
interface ChoiceInputProps<TId extends string>{
    inputProps?: Omit<ComponentPropsWithRef<"input">, "value" | "onChange" | "ref">
    query: Record<TId, string>;
    onAdd: (key: TId, value: string) => void;
}
export const ChoiceInput = <TId extends string,>({inputProps, query, onAdd}: ChoiceInputProps<TId>) => {
    const [searchItem, setSearchItem] = useState<string>("");
    const [isOpen, setIsOpen] = useState(false);

    const [selectedKey, setSelectedKey] = useState<TId | null>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const btnRef = useRef<HTMLButtonElement>(null);

    const searchQuery = Object.entries(query) as [TId, string][]
    const handleChange = (e: ChangeEvent<HTMLInputElement>)=>{
        const newValue = e.target.value;
        setSearchItem(newValue);
        setIsOpen(true);
    }
    const handleSelect =(e:MouseEvent, key: TId, value:string)=>{
        e.preventDefault();
        setSearchItem(value);
        setSelectedKey(key);
        setIsOpen(false);
    }    
    const handleReturnToParent=()=>{
        if(selectedKey !== null){
            onAdd(
                selectedKey,
                searchItem
            );            
            setSearchItem("");
            setSelectedKey(null);
            inputRef.current?.focus();
        }
    }
    const filteredQuery = searchQuery
                    .filter(([_,value])=>(value.toLowerCase()).includes(searchItem.toLowerCase()))
    return (
        <div>
            <input 
                {...inputProps}
                ref={inputRef}
                value={searchItem}
                onChange={handleChange}
                onBlur={()=>setIsOpen(false)}
                onFocus={()=>setIsOpen(true)}
            />
            {isOpen&&(
                filteredQuery.length === 0?
                ("Brak wyników"):
                (
                    <ul>{
                        filteredQuery.map(([key, value])=>(
                        <li key={key}
                            onMouseDown={(e) => handleSelect(e,key, value)}
                        >
                            {value}
                        </li>
                        ))}
                    </ul>
                )
            )}
        <button 
            ref={btnRef}
            type="button"
            disabled={selectedKey ===null}
            onClick={handleReturnToParent}
        >
                Dodaj
        </button>
        </div>
    )
}
