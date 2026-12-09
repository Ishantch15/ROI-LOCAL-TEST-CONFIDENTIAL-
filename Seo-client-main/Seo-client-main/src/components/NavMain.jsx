import {
     SidebarGroup,
     SidebarMenu,
     SidebarMenuButton,
     SidebarMenuItem,
     SidebarMenuSub,
     SidebarMenuSubButton,
     SidebarMenuSubItem
} from '@/components/ui/sidebar'
import { Link } from 'react-router-dom'

export function NavMain({ items }) {
     return (
          <SidebarGroup>
               <SidebarMenu>
                    {items.map((item) => (
                         <SidebarMenuItem key={item.title}>
                              <Link
                                   to={item.url}
                                   className="w-full">
                                   <SidebarMenuButton
                                        tooltip={item.title}
                                        className={item.active ? 'bg-gray-100' : 'bg-gray-150'}
                                        onClick={item.onClick}>
                                        {item.icon && <item.icon />}
                                        <span>{item.title}</span>
                                   </SidebarMenuButton>
                              </Link>
                              {item.items?.length ? (
                                   <SidebarMenuSub>
                                        {item.items.map((item) => (
                                             <SidebarMenuSubItem key={item.title}>
                                                  <SidebarMenuSubButton
                                                       asChild
                                                       isActive={item.isActive}>
                                                       <Link
                                                            to={item.url}
                                                            className="w-full">
                                                            <SidebarMenuButton
                                                                 tooltip={item.title}
                                                                 className={item.active ? 'bg-gray-100' : 'bg-gray-150'}
                                                                 onClick={item.onClick}>
                                                                 {item.icon && <item.icon />}
                                                                 <span>{item.title}</span>
                                                            </SidebarMenuButton>
                                                       </Link>
                                                  </SidebarMenuSubButton>
                                             </SidebarMenuSubItem>
                                        ))}
                                   </SidebarMenuSub>
                              ) : null}
                         </SidebarMenuItem>
                    ))}
               </SidebarMenu>
          </SidebarGroup>
     )
}
