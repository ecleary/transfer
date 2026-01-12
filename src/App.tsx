import { useState } from 'react'
import { SuccessScreen, TransferCard } from '@/components/transfer'

type Screen = 'form' | 'success'

const App = () => {
  const [screen, setScreen] = useState<Screen>('form')

  const handleSubmit = () => {
    setScreen('success')
  }

  const handleStartOver = () => {
    // TODO: Add confirmation modal in later phase
    setScreen('form')
  }

  const handleNewRequest = () => {
    setScreen('form')
  }

  const handleViewTransaction = () => {
    // TODO: Implement view transaction functionality
    console.log('View transaction clicked')
  }

  return (
    <div className="min-h-screen bg-gradient-background flex items-center justify-center p-8">
      {screen === 'form' ? (
        <TransferCard onSubmit={handleSubmit} onStartOver={handleStartOver} />
      ) : (
        <SuccessScreen onNewRequest={handleNewRequest} onViewTransaction={handleViewTransaction} />
      )}
    </div>
  )
}

export default App
