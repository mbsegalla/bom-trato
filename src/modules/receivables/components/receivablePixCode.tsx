import { Clipboard } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

import type { ReceivablePixQrCode } from '../helpers/receivablePixQrCode.helper';

interface ReceivablePixCodeProps {
  code: string;
  qr: ReceivablePixQrCode;
  mode: 'sandbox' | 'live';
  onCopy: () => void;
}

export function ReceivablePixCode({ code, qr, mode, onCopy }: ReceivablePixCodeProps) {
  const sandbox = mode === 'sandbox';
  const codeId = sandbox ? 'sandbox-pix-code' : 'live-pix-code';

  return (
    <div className="grid items-start gap-5 rounded-xl border border-border bg-background p-4 sm:grid-cols-[auto_minmax(0,1fr)]">
      <svg
        role="img"
        aria-label={
          sandbox ? 'QR Code Pix de teste — não utilizar para pagamentos reais' : 'QR Code Pix para pagamento'
        }
        viewBox={`0 0 ${qr.size} ${qr.size}`}
        shapeRendering="crispEdges"
        className="mx-auto size-56 max-w-full bg-white sm:mx-0"
      >
        <rect width={qr.size} height={qr.size} fill="#fff" />
        <path d={qr.path} fill="#000" />
      </svg>

      <div className="min-w-0">
        <label htmlFor={codeId} className="block text-sm font-medium">
          {sandbox ? 'Pix Copia e Cola — somente teste' : 'Pix Copia e Cola'}
        </label>

        <Textarea
          id={codeId}
          value={code}
          readOnly
          spellCheck={false}
          className="mt-2 min-h-24 font-mono text-xs break-all"
        />

        <Button type="button" variant="outline" onClick={onCopy} className="mt-3 cursor-pointer">
          <Clipboard aria-hidden="true" className="size-4" />
          {sandbox ? 'Copiar código de teste' : 'Copiar código Pix'}
        </Button>
      </div>
    </div>
  );
}
