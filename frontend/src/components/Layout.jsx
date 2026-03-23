import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from '@/components/ui/drawer';

export default function MobileDrawer({ open, onOpenChange, title, children }) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="dark:bg-zinc-900 dark:border-zinc-800">
        <DrawerHeader>
          <DrawerTitle className="dark:text-white">{title}</DrawerTitle>
        </DrawerHeader>
        <div className="px-4 pb-8 max-h-[70vh] overflow-y-auto">
          {children}
        </div>
      </DrawerContent>
    </Drawer>
  );
}