import { useState } from 'react'
import { SuccessScreen, TransferCard } from '@/components/transfer'

type Screen = 'form' | 'success'

const App = () => {
  const [screen, setScreen] = useState<Screen>('form')

  const handleSubmitSuccess = () => {
    setScreen('success')
  }

  const handleNewRequest = () => {
    setScreen('form')
  }

  const handleViewTransaction = () => {
    // TODO: Implement view transaction functionality
    console.log('View transaction clicked')
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center p-8"
      style={{ background: 'var(--color-gradient-background)' }}
    >
      {screen === 'form' ? (
        <TransferCard onSubmitSuccess={handleSubmitSuccess} />
      ) : (
        <SuccessScreen onNewRequest={handleNewRequest} onViewTransaction={handleViewTransaction} />
      )}
    </div>
  )
}

export default App
