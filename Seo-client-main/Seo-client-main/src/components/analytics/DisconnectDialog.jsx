// components/analytics/DisconnectDialog.jsx
import {
     AlertDialog,
     AlertDialogAction,
     AlertDialogCancel,
     AlertDialogContent,
     AlertDialogDescription,
     AlertDialogFooter,
     AlertDialogHeader,
     AlertDialogTitle,
     AlertDialogTrigger
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Trash2 } from 'lucide-react'

export default function DisconnectDialog({ onDisconnect }) {
     return (
          <AlertDialog>
               <AlertDialogTrigger asChild>
                    <Button
                         variant="destructive"
                         size="sm">
                         <Trash2
                              size={16}
                              className="mr-1"
                         />
                         Disconnect
                    </Button>
               </AlertDialogTrigger>
               <AlertDialogContent>
                    <AlertDialogHeader>
                         <AlertDialogTitle>Disconnect Google Analytics?</AlertDialogTitle>
                         <AlertDialogDescription>
                              This will remove the Google Analytics connection from this project. You can reconnect anytime.
                         </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                         <AlertDialogCancel>Cancel</AlertDialogCancel>
                         <AlertDialogAction onClick={onDisconnect}>Disconnect</AlertDialogAction>
                    </AlertDialogFooter>
               </AlertDialogContent>
          </AlertDialog>
     )
}
