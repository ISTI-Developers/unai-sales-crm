import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useAccess } from "@/hooks/useClients";
import { useRecallRequest } from "@/hooks/useRequests";
import { RequestTable } from "@/interfaces/requests.interface";
import { useAuth } from "@/providers/auth.provider";
import { CellContext } from "@tanstack/react-table"
import { FileSymlinkIcon, Undo2Icon } from "lucide-react";
import { Link } from "react-router-dom";

function Actions({ row }: CellContext<RequestTable, unknown>) {
    const { user } = useAuth();
    const request = row.original;
    const { mutate: recallRequest, isPending } = useRecallRequest();
    const { access } = useAccess("conforme.viewAll")

    const isRequestorID = user?.ID === request.user_id;
    const canRecall = (access || isRequestorID) && request.status !== 1
    const canGenerate = (access || isRequestorID) && (request.status === 1 && request.form_id === 1)
    return (
        <div>
            {canRecall &&
                <AlertDialog>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <AlertDialogTrigger asChild>
                                <Button variant="ghost" size="icon" className="size-7 text-red-400 hover:text-red-400">
                                    <Undo2Icon />
                                </Button>
                            </AlertDialogTrigger>
                        </TooltipTrigger>
                        <TooltipContent>Recall</TooltipContent>
                    </Tooltip>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Recall Conforme Request</AlertDialogTitle>
                            <AlertDialogDescription> Are you sure you want to delete this request?
                                This action cannot be undone.</AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction disabled={isPending} className="bg-red-400 text-white" onClick={() => recallRequest(request.request_no)}>Proceed</AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            }
            {canGenerate &&
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button asChild variant="ghost" size="icon" className="size-7 text-sky-400 hover:text-sky-400">
                            <Link to={`/conforme/${request.request_no}/generate`}>
                                <FileSymlinkIcon />
                                {request.status}
                            </Link>
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent>Generate</TooltipContent>
                </Tooltip>
            }
        </div>
    )
}

export default Actions