import { BadgeCheck, ChevronsUpDown, LogOut, Key } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
     DropdownMenu,
     DropdownMenuContent,
     DropdownMenuGroup,
     DropdownMenuItem,
     DropdownMenuLabel,
     DropdownMenuSeparator,
     DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from '@/components/ui/sidebar'

export function NavUser({ user, onLogout }) {
     const navigate = useNavigate()

     const changepassword = () => {
          // Navigate to appropriate change password route based on user role
          if (user?.role === 'user') {
               navigate('/dashboard/change-password')
          } else {
               // For admin, manager, team-lead, executive roles
               navigate('/admin/dashboard/change-password')
          }
     }
     const onBilling = () => {
          navigate('/dashboard/billings')
     }

     const { isMobile } = useSidebar()
     const avatarName = user?.fullName?.split(' ').reduce((acc, item, index) => {
          if (index > 1) {
               return acc
          }
          acc += item.split('')[0].toUpperCase()
          return acc
     }, '')

     return (
          <SidebarMenu>
               <SidebarMenuItem>
                    <DropdownMenu>
                         <DropdownMenuTrigger asChild>
                              <SidebarMenuButton
                                   size="lg"
                                   className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground">
                                   <Avatar className="h-8 w-8 rounded-lg">
                                        <AvatarImage
                                             src={user.avatar}
                                             alt={user.name}
                                        />
                                        <AvatarFallback className="rounded-lg bg-blue-400">{avatarName}</AvatarFallback>
                                   </Avatar>
                                   <div className="grid flex-1 text-left text-sm leading-tight">
                                        <span className="truncate font-semibold">{user.fullName}</span>
                                        <span className="truncate text-xs">{user.email}</span>
                                   </div>
                                   <ChevronsUpDown className="ml-auto size-4" />
                              </SidebarMenuButton>
                         </DropdownMenuTrigger>
                         <DropdownMenuContent
                              className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg"
                              side={isMobile ? 'bottom' : 'right'}
                              align="end"
                              sideOffset={4}>
                              <DropdownMenuLabel className="p-0 font-normal">
                                   <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                                        <Avatar className="h-8 w-8 rounded-lg">
                                             <AvatarImage
                                                  src={user.avatar}
                                                  alt={user.name}
                                             />
                                             <AvatarFallback className="rounded-lg bg-blue-400">{avatarName}</AvatarFallback>
                                        </Avatar>
                                        <div className="grid flex-1 text-left text-sm leading-tight">
                                             <span className="truncate text-xs">{user.email}</span>
                                        </div>
                                   </div>
                              </DropdownMenuLabel>
                              <DropdownMenuSeparator />

                              <DropdownMenuGroup>
                                   {/* <DropdownMenuItem className="cursor-pointer">
                                        <BadgeCheck />
                                        Account
                                   </DropdownMenuItem> */}

                                   {/* Change Password - Available for ALL roles */}
                                   <DropdownMenuItem
                                        className="cursor-pointer"
                                        onClick={() => changepassword()}>
                                        <Key />
                                        Change Password
                                   </DropdownMenuItem>

                                   {/* Conditional rendering for Billings - only show for regular users */}
                                   {user?.role === 'user' && (
                                        <DropdownMenuItem
                                             className="cursor-pointer"
                                             onClick={() => onBilling()}>
                                             <BadgeCheck />
                                             Billings
                                        </DropdownMenuItem>
                                   )}
                              </DropdownMenuGroup>

                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                   className="cursor-pointer"
                                   onClick={() => onLogout()}>
                                   <LogOut />
                                   Log out
                              </DropdownMenuItem>
                         </DropdownMenuContent>
                    </DropdownMenu>
               </SidebarMenuItem>
          </SidebarMenu>
     )
}
