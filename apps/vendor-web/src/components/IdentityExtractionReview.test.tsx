import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { IdentityExtractionReview, type IdentityExtraction } from '@materyalph/web-ui'
import { expect, test, vi } from 'vitest'

const extracted: IdentityExtraction = { status: 'EXTRACTED', confidence: 0.9, suggestions: { surname: 'DELA CRUZ', firstName: 'JUAN', idNumber: 'TEST-1234' } }

test('OCR suggestions remain separate until reviewed and explicitly applied', async () => {
  const apply = vi.fn()
  render(<IdentityExtractionReview fileId="first" idType="NATIONAL_ID" load={async () => extracted} onApply={apply} />)
  expect(await screen.findByRole('heading', { name: 'Review extracted details' })).toBeVisible()
  const surname = screen.getByLabelText('Surname')
  expect(surname).not.toHaveAttribute('name')
  expect(apply).not.toHaveBeenCalled()
  fireEvent.change(surname, { target: { value: 'SANTOS' } })
  fireEvent.click(screen.getByRole('button', { name: 'Use reviewed details' }))
  expect(apply).toHaveBeenCalledWith({ surname: 'SANTOS', firstName: 'JUAN', idNumber: 'TEST-1234' })
  expect(screen.queryByLabelText('ID number')).not.toBeInTheDocument()
})

test('unreadable images offer retry and preserve manual entry', async () => {
  const load = vi.fn().mockResolvedValueOnce({ status: 'FAILED', confidence: null, suggestions: {} }).mockResolvedValueOnce(extracted)
  render(<IdentityExtractionReview fileId="first" idType="NATIONAL_ID" load={load} onApply={vi.fn()} />)
  expect(await screen.findByRole('alert')).toHaveTextContent('enter the details manually')
  fireEvent.click(screen.getByRole('button', { name: 'Retry ID reading' }))
  expect(await screen.findByLabelText('Surname')).toHaveValue('DELA CRUZ')
  expect(load).toHaveBeenCalledTimes(2)
})

test('late OCR responses from a replaced file cannot overwrite the current result', async () => {
  let finishOld!: (result: IdentityExtraction) => void
  const previous = new Promise<IdentityExtraction>(resolve => { finishOld = resolve })
  const view = render(<IdentityExtractionReview fileId="first" idType="NATIONAL_ID" load={() => previous} onApply={vi.fn()} />)
  view.rerender(<IdentityExtractionReview fileId="replacement" idType="PASSPORT" load={async () => ({ ...extracted, suggestions: { surname: 'CURRENT' } })} onApply={vi.fn()} />)
  expect(await screen.findByLabelText('Surname')).toHaveValue('CURRENT')
  finishOld(extracted)
  await waitFor(() => expect(screen.getByLabelText('Surname')).toHaveValue('CURRENT'))
})

test('PDF fallback is clear and representative review uses one full name field', async () => {
  const view = render(<IdentityExtractionReview fileId="pdf" idType="PASSPORT" load={async () => ({ status: 'UNSUPPORTED', confidence: null, suggestions: {} })} onApply={vi.fn()} />)
  expect(await screen.findByRole('alert')).toHaveTextContent('Keep this PDF')
  view.rerender(<IdentityExtractionReview fileId="image" idType="PASSPORT" representative load={async () => ({ ...extracted, suggestions: { fullName: 'JUAN DELA CRUZ', idNumber: 'TEST-1234' } })} onApply={vi.fn()} />)
  expect(await screen.findByLabelText('Full name')).toHaveValue('JUAN DELA CRUZ')
  expect(screen.queryByLabelText('Surname')).not.toBeInTheDocument()
})
