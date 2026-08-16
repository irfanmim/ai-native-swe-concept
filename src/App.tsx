import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import AppShell from './components/layout/AppShell'
import ErrorBoundary from './components/ErrorBoundary'
import ErrorFallback from './components/ErrorFallback'
import PageLoader from './components/PageLoader'

const DiagramGallery = lazy(() => import('./pages/DiagramGallery'))
const AllDiagrams = lazy(() => import('./pages/AllDiagrams'))
const ConceptPage = lazy(() => import('./components/concept/ConceptPage'))
const NotFound = lazy(() => import('./pages/NotFound'))

function App() {
  return (
    <ErrorBoundary fallback={(reset) => <ErrorFallback onReset={reset} />}>
      <BrowserRouter>
        <Routes>
          <Route element={<AppShell />}>
            <Route
              index
              element={
                <Suspense fallback={<PageLoader />}>
                  <DiagramGallery />
                </Suspense>
              }
            />
            <Route
              path="diagrams"
              element={
                <Suspense fallback={<PageLoader />}>
                  <AllDiagrams />
                </Suspense>
              }
            />
            <Route
              path="concepts/:slug"
              element={
                <Suspense fallback={<PageLoader />}>
                  <ConceptPage />
                </Suspense>
              }
            />
            <Route
              path="*"
              element={
                <Suspense fallback={<PageLoader />}>
                  <NotFound />
                </Suspense>
              }
            />
          </Route>
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  )
}

export default App
