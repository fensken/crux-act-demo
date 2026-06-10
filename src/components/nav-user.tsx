"use client"

import { useRouter } from "next/navigation"
import {
  ArrowCounterClockwiseIcon,
  CheckIcon,
  SignOutIcon,
  UserSwitchIcon,
} from "@phosphor-icons/react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import { initialsOf } from "@/lib/crux/format"
import { useStore } from "@/lib/store/store-context"
import { cn } from "@/lib/utils"

export function NavUser() {
  const { isMobile } = useSidebar()
  const { accounts, currentAccount, joinAs, logout, reset } = useStore()
  const router = useRouter()

  if (!currentAccount) return null

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <SidebarMenuButton
                size="lg"
                className="justify-center md:h-8 md:p-0 data-open:bg-sidebar-accent data-open:text-sidebar-accent-foreground"
              />
            }
          >
            <Avatar className="size-8 rounded-lg">
              <AvatarFallback className={cn("rounded-lg text-xs font-medium", currentAccount.color)}>
                {initialsOf(currentAccount.name)}
              </AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="min-w-60 rounded-lg"
            side={isMobile ? "bottom" : "right"}
            align="end"
            sideOffset={4}
          >
            <DropdownMenuGroup>
              <DropdownMenuLabel className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <UserSwitchIcon className="size-3.5" /> Switch account
              </DropdownMenuLabel>
              {accounts.map((a) => (
                <DropdownMenuItem
                  key={a.id}
                  onClick={() => {
                    joinAs(a.id)
                    router.push("/board?view=today")
                  }}
                >
                  <Avatar className="h-6 w-6 rounded-md">
                    <AvatarFallback className={cn("rounded-md text-[10px] font-medium", a.color)}>
                      {initialsOf(a.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="grid flex-1 leading-tight">
                    <span className="truncate text-sm">{a.name}</span>
                    <span className="truncate text-xs text-muted-foreground">{a.handle}</span>
                  </div>
                  {a.id === currentAccount.id ? <CheckIcon className="ml-auto size-4" /> : null}
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => {
                logout()
                router.push("/")
              }}
            >
              <SignOutIcon />
              Log out / join screen
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              onClick={() => {
                reset()
                router.push("/")
              }}
            >
              <ArrowCounterClockwiseIcon />
              Reset demo data
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
