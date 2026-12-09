import BasicSection from "@/components/client_tagging/basic.section";
import ContactSection from "@/components/client_tagging/contact.section";
import SalesSection from "@/components/client_tagging/sales.section";
import { Button } from "@/components/ui/button"
import { useSalesUnits } from "@/hooks/useCompanies";
import { useInsertTaggingRequest } from "@/hooks/useRequests"
import { List } from "@/interfaces";
import { ClientTagForm } from "@/interfaces/client.interface";
import { useAuth } from "@/providers/auth.provider";
import { ChevronLeft, Loader2 } from "lucide-react"
import { Dispatch, SetStateAction, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { v4 } from "uuid";

export interface Section {
    client: ClientTagForm,
    setClient: Dispatch<SetStateAction<ClientTagForm>>
}

interface ClientTagFormParsed extends Omit<ClientTagForm, "company" | "account_executive"> {
    company: number;
    account_executive: string[];

}
function CreateClientTaggingRequest() {
    const { user } = useAuth();
    const [params] = useSearchParams();
    const { mutate: createRequest, isPending } = useInsertTaggingRequest()
    const { data: salesUnits = [] } = useSalesUnits();

    const navigate = useNavigate();
    const [client, setClient] = useState<ClientTagForm>({
        name: "",
        industry: null,
        brand: "",
        company: user ? user.company ? `${user.company.name}` : "" : "",
        sales_unit: String(user?.sales_unit?.unit_name ?? ""),
        account_executive: [],
        status: 44,
        mediums: [],
        contact_persons: [{
            name: "",
            designation: "",
            contact_number: "",
            email_address: "",
            source: "",
            birthday: "",
            is_primary: true,
        }],
        address: "",
        type: null,
        initial_transaction: "",
        is_parent: false,
        source: "new",
        source_id: null,
    })

    const handleSubmit = () => {
        if (!user || !salesUnits) return;


        let token = params.get("token");
        if (!token) {
            token = v4();
        }

        const clientRequestData: ClientTagFormParsed = {
            ...client,
            company: user.company?.ID ?? 1,
            sales_unit: String(salesUnits.find(unit => unit.sales_unit_name === client.sales_unit)?.sales_unit_id ?? ""),
            account_executive: (client.account_executive as List[]).map(account => account.id),
            mediums: (client.mediums as List[]).map(medium => medium.id),
        }

        createRequest({
            user_id: Number(user.ID),
            form_id: 2,
            details: JSON.stringify(clientRequestData),
            token,
        }, {
            onSuccess: (data) => {
                navigate(`/client_tagging/${data.item?.request_no}`);
            }
        })

    }
    return (
        <div className="flex flex-col gap-4 p-4">
            {isPending && <div className='fixed top-0 left-0 flex items-center justify-center z-[999] bg-black/10 backdrop-blur-sm w-full h-full'>
                <div className='flex flex-col items-center justify-center animate-pulse'>
                    <Loader2 className='animate-spin' size={32} />
                    Submitting your request. Please wait...
                </div>
            </div>}
            <header className='flex items-center gap-2'>
                <Button variant="link" type="button" onClick={() => {
                    navigate(-1)
                }}>
                    <ChevronLeft /> Back
                </Button>
                <span>|</span>
                <p className='font-semibold pl-2'>
                    Client Tagging Request
                </p>
            </header>
            <form className="container-parent min-h-0 flex-1 mx-auto shrink-0 flex flex-col gap-4" onSubmit={(e) => {
                e.preventDefault();
                handleSubmit()
            }}>
                <SalesSection client={client} setClient={setClient} />
                <BasicSection client={client} setClient={setClient} />
                <ContactSection client={client} setClient={setClient} />
                <section className="container-layout flex flex-col gap-4 overflow-hidden rounded-lg border p-5 md:flex-row md:items-center md:justify-between">
                    <div className="space-y-1">
                        <h3 className="font-semibold">Ready to submit?</h3>
                        <p className="text-sm text-muted-foreground max-w-lg">
                            Please review the client information before submitting your request.
                            Make sure all required fields are completed.
                        </p>
                    </div>

                    <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
                        <Button type="submit" className="gap-2">
                            Submit Request
                        </Button>
                    </div>
                </section>
            </form>
        </div>
    )
}

export default CreateClientTaggingRequest