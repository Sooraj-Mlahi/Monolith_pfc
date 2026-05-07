"use client";

import { useState, useCallback } from "react";
import { Eye, RotateCcw, FileText } from "lucide-react";
import { toast } from "sonner";
import { useData } from "@/contexts/data-context";
import { ContractStatusBar } from "@/components/dashboard/contract-status-bar";
import { ContractPreviewModal } from "@/components/dashboard/contract-preview-modal";

export default function ContractsPage() {
  const { contracts, updateContract, getContractStatusUpdate, sendContractForSignature } =
    useData();

  const [selectedContract, setSelectedContract] = useState(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [loadingRefresh, setLoadingRefresh] = useState(new Set());

  const handlePreview = (contract) => {
    setSelectedContract(contract);
    setIsPreviewOpen(true);
  };

  const handleClosePreview = () => {
    setIsPreviewOpen(false);
    setSelectedContract(null);
  };

  const handleSendFromModal = (contractId) => {
    const contract = contracts.find((c) => c.id === contractId);
    if (contract) {
      sendContractForSignature(contractId, contract.clientEmail);
    }
  };

  const handleRefreshStatus = useCallback(
    (contractId) => {
      setLoadingRefresh((prev) => new Set(prev).add(contractId));

      setTimeout(() => {
        const updates = getContractStatusUpdate(contractId);
        if (updates) {
          updateContract(contractId, updates);
          const statusLabels = { sent: "Sent", opened: "Opened", signed: "Signed" };
          toast.success(`Status updated to: ${statusLabels[updates.status]}`);
        }
        setLoadingRefresh((prev) => {
          const newSet = new Set(prev);
          newSet.delete(contractId);
          return newSet;
        });
      }, 1000);
    },
    [contracts, getContractStatusUpdate, updateContract]
  );

  if (contracts.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
            <FileText className="mx-auto h-12 w-12 text-slate-400" />
            <h2 className="mt-4 text-lg font-semibold text-slate-900">No contracts yet</h2>
            <p className="mt-2 text-sm text-slate-600">
              Create a contract from a lead to get started with DocuSeal signing.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="mx-auto max-w-7xl px-2 sm:px-6 lg:px-8 py-4 sm:py-8 pb-24 sm:pb-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Contracts</h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage and track DocuSeal contract signatures
          </p>
        </div>

        {/* Contracts Grid */}
        <div className="space-y-4">
          {contracts.map((contract) => (
            <div
              key={contract.id}
              className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="grid gap-6 md:grid-cols-[1fr_300px_150px]">
                {/* Contract Info */}
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="font-semibold text-slate-900">{contract.title}</h3>
                      <p className="text-sm text-slate-600 mt-1">
                        {contract.clientName} ({contract.clientEmail})
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-slate-900">
                        ${contract.amount.toLocaleString("en-US")}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        {new Date(contract.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  {/* Status Details */}
                  <div className="text-xs text-slate-600 space-y-1">
                    {contract.sentAt && (
                      <p>
                        <span className="font-medium">Sent:</span>{" "}
                        {new Date(contract.sentAt).toLocaleString()}
                      </p>
                    )}
                    {contract.openedAt && (
                      <p>
                        <span className="font-medium">Opened:</span>{" "}
                        {new Date(contract.openedAt).toLocaleString()}
                      </p>
                    )}
                    {contract.signedAt && (
                      <p>
                        <span className="font-medium">Signed:</span>{" "}
                        {new Date(contract.signedAt).toLocaleString()}
                      </p>
                    )}
                  </div>
                </div>

                {/* Status Bar */}
                <div className="flex items-center">
                  <ContractStatusBar status={contract.status} />
                </div>

                {/* Actions */}
                <div className="flex flex-col gap-2">
                  <button
                    onClick={() => handlePreview(contract)}
                    className="inline-flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
                  >
                    <Eye className="h-4 w-4" />
                    Preview
                  </button>
                  <button
                    onClick={() => handleRefreshStatus(contract.id)}
                    disabled={loadingRefresh.has(contract.id)}
                    className="inline-flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <RotateCcw
                      className={`h-4 w-4 ${
                        loadingRefresh.has(contract.id) ? "animate-spin" : ""
                      }`}
                    />
                    Refresh
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Preview Modal */}
      <ContractPreviewModal
        contract={selectedContract}
        isOpen={isPreviewOpen}
        onClose={handleClosePreview}
        onSend={handleSendFromModal}
      />
    </div>
  );
}
