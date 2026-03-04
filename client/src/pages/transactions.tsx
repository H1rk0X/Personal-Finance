import { useState } from "react";
import { useTransactions, useCreateTransaction, useDeleteTransaction, useUploadCsv } from "@/hooks/use-transactions";
import { format, parseISO } from "date-fns";
import { Plus, Upload, Trash2, Filter, Search, Receipt } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";

export default function Transactions() {
  const { data: transactions, isLoading } = useTransactions();
  const createTx = useCreateTransaction();
  const deleteTx = useDeleteTransaction();
  const uploadCsv = useUploadCsv();
  
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");

  const [formData, setFormData] = useState({
    amount: "",
    category: "",
    date: format(new Date(), 'yyyy-MM-dd'),
    description: "",
    transactionType: "expense"
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createTx.mutate({
      ...formData,
      amount: formData.amount, // backend expects what Drizzle Zod expects, we send string mapped to numeric
    }, {
      onSuccess: () => {
        setIsOpen(false);
        setFormData({
          amount: "", category: "", date: format(new Date(), 'yyyy-MM-dd'), description: "", transactionType: "expense"
        });
      }
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      uploadCsv.mutate(file);
    }
  };

  const filteredData = transactions?.filter(tx => {
    const matchesSearch = tx.description.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          tx.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === "all" || tx.transactionType === typeFilter;
    return matchesSearch && matchesType;
  }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Transactions</h1>
          <p className="text-muted-foreground mt-1">Manage and track your daily spending.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <input 
              type="file" 
              accept=".csv" 
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
              onChange={handleFileUpload}
              disabled={uploadCsv.isPending}
            />
            <Button variant="outline" className="gap-2 rounded-xl">
              <Upload className="w-4 h-4" />
              {uploadCsv.isPending ? "Uploading..." : "Import CSV"}
            </Button>
          </div>
          
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20">
                <Plus className="w-4 h-4" /> Add Record
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px] rounded-2xl glass-card border-none">
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold">New Transaction</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-5 mt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Type</Label>
                    <Select value={formData.transactionType} onValueChange={(val) => setFormData({...formData, transactionType: val})}>
                      <SelectTrigger className="rounded-xl border-border/50 bg-background/50">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="expense">Expense</SelectItem>
                        <SelectItem value="income">Income</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Amount</Label>
                    <Input required type="number" step="0.01" min="0" value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} className="rounded-xl border-border/50 bg-background/50" placeholder="0.00" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Description</Label>
                  <Input required value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="rounded-xl border-border/50 bg-background/50" placeholder="Grocery, Salary, etc." />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Category</Label>
                    <Input required value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="rounded-xl border-border/50 bg-background/50" placeholder="Food, Utilities..." />
                  </div>
                  <div className="space-y-2">
                    <Label>Date</Label>
                    <Input required type="date" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} className="rounded-xl border-border/50 bg-background/50" />
                  </div>
                </div>
                <Button type="submit" disabled={createTx.isPending} className="w-full rounded-xl py-6 mt-2">
                  {createTx.isPending ? "Saving..." : "Save Transaction"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="glass-card rounded-2xl overflow-hidden flex flex-col">
        <div className="p-4 border-b border-border/50 bg-muted/20 flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search transactions..." 
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="pl-9 rounded-xl border-border/50 bg-background/50 w-full"
            />
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Filter className="w-4 h-4 text-muted-foreground" />
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-[140px] rounded-xl border-border/50 bg-background/50">
                <SelectValue placeholder="All Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="income">Income</SelectItem>
                <SelectItem value="expense">Expense</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="overflow-x-auto">
          {isLoading ? (
            <div className="p-6 space-y-4">
              {[1, 2, 3, 4, 5].map(i => <Skeleton key={i} className="h-12 w-full rounded-lg" />)}
            </div>
          ) : filteredData?.length === 0 ? (
            <div className="p-16 text-center text-muted-foreground flex flex-col items-center">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
                <Receipt className="w-8 h-8 opacity-40" />
              </div>
              <h3 className="text-lg font-bold text-foreground mb-1">No transactions found</h3>
              <p>Try adjusting your search or add a new record.</p>
            </div>
          ) : (
            <table className="w-full text-sm text-left">
              <thead className="bg-muted/30 text-muted-foreground text-xs uppercase font-semibold">
                <tr>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Description</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Type</th>
                  <th className="px-6 py-4 text-right">Amount</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/30">
                {filteredData?.map((tx) => (
                  <tr key={tx.id} className="hover:bg-muted/10 transition-colors group">
                    <td className="px-6 py-4 font-medium">{format(parseISO(tx.date), 'MMM dd, yyyy')}</td>
                    <td className="px-6 py-4 text-foreground font-semibold">{tx.description}</td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 rounded-md bg-secondary text-secondary-foreground text-xs font-medium">
                        {tx.category}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`flex items-center gap-1.5 text-xs font-semibold ${tx.transactionType === 'income' ? 'text-emerald-500' : 'text-rose-500'}`}>
                        <div className={`w-1.5 h-1.5 rounded-full ${tx.transactionType === 'income' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                        {tx.transactionType.charAt(0).toUpperCase() + tx.transactionType.slice(1)}
                      </span>
                    </td>
                    <td className={`px-6 py-4 text-right font-bold tracking-tight ${tx.transactionType === 'income' ? 'text-emerald-500' : ''}`}>
                      {tx.transactionType === 'income' ? '+' : '-'}${Number(tx.amount).toLocaleString('en-US', {minimumFractionDigits: 2})}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => {
                          if(confirm("Are you sure you want to delete this?")) {
                            deleteTx.mutate(tx.id);
                          }
                        }}
                        className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </motion.div>
  );
}
