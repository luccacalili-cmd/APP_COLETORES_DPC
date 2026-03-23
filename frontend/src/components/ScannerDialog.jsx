import { useEffect } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog";

export default function ScannerDialog({ open, onOpenChange, onScan }) {
  useEffect(() => {
    let scanner = null;

    if (open) {
      // Pequeno delay para garantir que o elemento 'reader' apareça na tela
      const timer = setTimeout(() => {
        scanner = new Html5QrcodeScanner('reader', {
          fps: 10,
          qrbox: { width: 250, height: 250 },
          aspectRatio: 1.0
        });

        scanner.render((decodedText) => {
          onScan(decodedText); // Envia o texto lido para a busca
          scanner.clear();      // Desliga a câmera
          onOpenChange(false); // Fecha a janelinha
        }, (error) => {
          // Apenas ignoramos erros de "QR não encontrado" enquanto a câmera busca
        });
      }, 300);

      return () => {
        clearTimeout(timer);
        if (scanner) {
          scanner.clear().catch(err => console.error("Erro ao limpar scanner", err));
        }
      };
    }
  }, [open, onOpenChange, onScan]);

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="dark:bg-zinc-900 dark:border-zinc-800 max-w-[90vw] rounded-xl">
        <AlertDialogHeader>
          <AlertDialogTitle className="dark:text-white text-center uppercase tracking-wider">
            Escanear QR CODE
          </AlertDialogTitle>
        </AlertDialogHeader>
        
        {/* Aqui é onde a imagem da câmera vai aparecer */}
        <div id="reader" className="overflow-hidden rounded-lg bg-zinc-100 dark:bg-black min-h-[250px]"></div>
        
        <div className="flex justify-center mt-4">
          <AlertDialogCancel className="w-full">Cancelar</AlertDialogCancel>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}