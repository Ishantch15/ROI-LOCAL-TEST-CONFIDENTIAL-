// components/analytics/ReconnectDialog.jsx
import {
     AlertDialog,
     AlertDialogAction,
     AlertDialogCancel,
     AlertDialogContent,
     AlertDialogDescription,
     AlertDialogFooter,
     AlertDialogHeader,
     AlertDialogTitle
} from '@/components/ui/alert-dialog'
import { RefreshCw, AlertTriangle } from 'lucide-react'

export default function ReconnectDialog({ isOpen, onClose, onReconnect, serviceName = 'Google Analytics', isReconnecting = false }) {
     return (
          <AlertDialog
               open={isOpen}
               onOpenChange={onClose}>
               <AlertDialogContent>
                    <AlertDialogHeader>
                         <AlertDialogTitle className="flex items-center gap-2">
                              <AlertTriangle className="h-5 w-5 text-amber-500" />
                              Reconnection Required
                         </AlertDialogTitle>
                         <AlertDialogDescription>
                              Your {serviceName} connection has expired. Please reconnect to continue accessing your data.
                         </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                         <AlertDialogCancel disabled={isReconnecting}>Cancel</AlertDialogCancel>
                         <AlertDialogAction
                              onClick={onReconnect}
                              disabled={isReconnecting}>
                              {isReconnecting ? (
                                   <>
                                        <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                                        Reconnecting...
                                   </>
                              ) : (
                                   `Reconnect ${serviceName}`
                              )}
                         </AlertDialogAction>
                    </AlertDialogFooter>
               </AlertDialogContent>
          </AlertDialog>
     )
}
