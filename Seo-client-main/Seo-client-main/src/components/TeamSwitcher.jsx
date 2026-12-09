import {
     DropdownMenu,
     // DropdownMenuContent,
     // DropdownMenuItem,
     // DropdownMenuLabel,
     // DropdownMenuSeparator,
     // DropdownMenuShortcut,
     DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import {
     SidebarMenu,
     SidebarMenuButton,
     SidebarMenuItem
     // useSidebar,
} from '@/components/ui/sidebar'
import Rlogo from '@/assets/Rlogo.png'
// import Roispectrum from '@/assets/Roispectrum.png'

export function TeamSwitcher() {
     // const { isMobile } = useSidebar()
     // const [activeTeam, setActiveTeam] = React.useState(teams[0])

     return (
          <SidebarMenu>
               <SidebarMenuItem>
                    <DropdownMenu>
                         <DropdownMenuTrigger asChild>
                              <SidebarMenuButton
                                   size="lg"
                                   className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground">
                                   <div className="flex aspect-square size-8 items-center justify-center rounded-lg text-sidebar-primary-foreground">
                                        <img
                                             className="h-6 w-auto"
                                             src={Rlogo}
                                             alt="Logo"
                                        />
                                   </div>
                                   <div className="grid flex-1 text-left text-sm leading-tight">
                                        <span className="truncate font-semibold">{/* {activeTeam.name} */}</span>
                                        {/* <span className="truncate font-semibold text-blue-gray-800">{activeTeam.name}esgtbrjkdbfierb</span> */}
                                        <span className="text-gray-700 text-lg font-extrabold">ROI Spectrum</span>
                                        <hr className="bg-orange-500 border-2 border-blue-900" />
                                        {/* <span className="truncate text-xs">{activeTeam.plan}</span> */}
                                   </div>
                                   {/* <ChevronsUpDown className="ml-auto" /> */}
                              </SidebarMenuButton>
                         </DropdownMenuTrigger>
                         {/* <DropdownMenuContent
            className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg"
            align="start"
            side={isMobile ? "bottom" : "right"}
            sideOffset={4}>
            <DropdownMenuLabel className="text-xs text-muted-foreground">
              Teams
            </DropdownMenuLabel>
            {teams.map((team, index) => (
              <DropdownMenuItem key={team.name} onClick={() => setActiveTeam(team)} className="gap-2 p-2">
                <div className="flex size-6 items-center justify-center rounded-sm border">
                  <team.logo className="size-4 shrink-0" />
                </div>
                {team.name}
                <DropdownMenuShortcut>⌘{index + 1}</DropdownMenuShortcut>
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem className="gap-2 p-2">
              <div
                className="flex size-6 items-center justify-center rounded-md border bg-background">
                <Plus className="size-4" />
              </div>
              <div className="font-medium text-muted-foreground">Add team</div>
            </DropdownMenuItem>
          </DropdownMenuContent> */}
                    </DropdownMenu>
               </SidebarMenuItem>
          </SidebarMenu>
     )
}
