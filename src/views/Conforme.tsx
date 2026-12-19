import Container from '@/misc/Container'
import Page from '@/misc/Page'
import Main from '@/pages/conforme/main'
import { lazy } from 'react'
import { Helmet } from 'react-helmet'
import { Route, Routes } from 'react-router-dom'

const GenerateConforme = lazy(() => import('@/pages/conforme/generate'))
const CreateConforme = lazy(() => import('@/pages/conforme/create'))
const CreateV2 = lazy(() => import('@/pages/conforme/v2/create'))
const ViewConforme = lazy(() => import('@/pages/conforme/view'))

const Conforme = () => {
    return (
        <Container title="Conforme" className='p-0 scrollbar-none'>
            <Helmet>
                <title>Conforme | Approvals | Sales Platform</title>
            </Helmet>
            <Page className='space-y-4'>
                <Routes>
                    <Route index element={<Main />} />
                    <Route path=":request_no" element={<ViewConforme />} />
                    <Route path=":request_no/generate" element={<GenerateConforme />} />
                    <Route path="create" element={<CreateConforme />} />
                    <Route path="/v2/create" element={<CreateV2 />} />
                </Routes>
            </Page>
        </Container>
    )
}


export default Conforme