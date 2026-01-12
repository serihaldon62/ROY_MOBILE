import { Coins } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLanguage, Currency } from "@/lib/i18n/LanguageContext";

const currencies: { code: Currency; label: string; symbol: string }[] = [
  { code: 'EUR', label: 'Euro', symbol: '€' },
  { code: 'INR', label: 'Indian Rupee', symbol: '₹' },
];

interface CurrencySelectorProps {
  variant?: 'default' | 'ghost' | 'outline';
  showLabel?: boolean;
}

export function CurrencySelector({ variant = 'ghost', showLabel = false }: CurrencySelectorProps) {
  const { regionInfo, setCurrency } = useLanguage();
  
  const currentCurrency = currencies.find(c => c.code === regionInfo.currency);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant={variant} size="sm" className="gap-2">
          <Coins className="w-4 h-4" />
          {showLabel && currentCurrency && (
            <span className="hidden sm:inline">{currentCurrency.symbol} {currentCurrency.label}</span>
          )}
          {!showLabel && currentCurrency && (
            <span className="text-xs font-medium">{currentCurrency.symbol}</span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {currencies.map((curr) => (
          <DropdownMenuItem
            key={curr.code}
            onClick={() => setCurrency(curr.code)}
            className={regionInfo.currency === curr.code ? 'bg-primary/10' : ''}
          >
            <span className="mr-2 font-medium">{curr.symbol}</span>
            {curr.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
