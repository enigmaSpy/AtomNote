
export const ReturnButton = ({handleBack}:{handleBack:()=>void}) => {
  return (
    <button className='btn btn-back' onClick={handleBack}>
        ← Wróć
    </button>
  )
}
