import Container from "@/misc/Container"
import Page from "@/misc/Page"
import CreateClientTaggingRequest from "@/pages/clientTagging/create"
import Main from "@/pages/clientTagging/main"
import ViewRequest from "@/pages/clientTagging/view"
import { Helmet } from "react-helmet"
import { Route, Routes } from "react-router-dom"

function ClientTagging() {
    return (
        <Container title="Approvals | Client Taggging" className='p-0'>
            <Helmet>
                <title>Client Tagging | Approvals | Sales Platform</title>
            </Helmet>
            <Page className='space-y-4'>
                <Routes>
                    <Route index element={<Main />} />
                    <Route path=":request_no" element={<ViewRequest />} />
                    <Route path="create" element={<CreateClientTaggingRequest />} />
                </Routes>
            </Page>
        </Container>
    )
}

export default ClientTagging