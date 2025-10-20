import { Card, CardContent, CardHeader, CardTitle } from "@/ui/components/card";
import { Badge } from "@/ui/components/badge";
import { Button } from "@/ui/components/button";
import { DollarSign, Download, Receipt, Tag, Plus, RefreshCw } from "lucide-react";

export function PaymentsTab() {
    return (
        <div className="space-y-4">
            {/* Payment Status */}
            <Card className="gap-0">
                <CardHeader className="pb-4">
                    <CardTitle className="text-base flex items-center justify-between">
                        <span>Payment Status</span>
                        <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">
                            Paid
                        </Badge>
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex gap-2">
                            <Button size="sm">
                                <DollarSign className="size-4" />
                                Collect Payment
                            </Button>
                            <Button size="sm" variant="outline">
                                <Receipt className="size-4" />
                                Record Payment
                            </Button>
                        </div>
                        <Button size="sm" variant="outline">
                            <RefreshCw className="size-4" />
                            Issue Refund
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Payment Breakdown */}
            <Card className="gap-0">
                <CardHeader className="pb-4">
                    <CardTitle className="text-base flex items-center justify-between">
                        <span>Payment Breakdown</span>
                        <Button size="sm" variant="ghost">
                            <Tag className="size-4" />
                            Apply Discount
                        </Button>
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2.5">
                        <div className="flex items-center justify-between text-sm">
                            <span className="text-secondary">Consultation Fee</span>
                            <span className="font-medium text-default">₹1,500.00</span>
                        </div>

                        <div className="flex items-center justify-between text-sm">
                            <span className="text-secondary">Platform Fee</span>
                            <span className="font-medium text-default">₹50.00</span>
                        </div>

                        <div className="flex items-center justify-between text-sm">
                            <span className="text-success">Discount (FIRST10)</span>
                            <span className="font-medium text-success">-₹150.00</span>
                        </div>

                        <div className="flex items-center justify-between text-sm">
                            <span className="text-secondary">GST (18%)</span>
                            <span className="font-medium text-default">₹252.00</span>
                        </div>

                        <div className="pt-2 border-t border-default">
                            <div className="flex items-center justify-between">
                                <span className="text-base font-semibold text-default">Total Amount</span>
                                <span className="text-base font-bold text-default">₹1,652.00</span>
                            </div>
                        </div>
                    </div>

                    {/* Applied Discount Info */}
                    <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-md">
                        <div className="flex items-start justify-between gap-2">
                            <div className="flex-1">
                                <div className="text-sm font-medium text-emerald-900 mb-1">
                                    Discount Applied: FIRST10
                                </div>
                                <div className="text-xs text-emerald-700">
                                    10% off on first consultation • Applied by: Admin User • Reason: First-time patient discount
                                </div>
                            </div>
                            <Button size="sm" variant="ghost" className="text-emerald-700 hover:text-emerald-900">
                                Remove
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Payment Ledger */}
            <Card className="gap-0">
                <CardHeader className="pb-4">
                    <CardTitle className="text-base">Payment Ledger</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-3">
                        {/* Payment Entry 1 */}
                        <div className="p-3 border border-default rounded-md">
                            <div className="flex items-start justify-between mb-2">
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="text-sm font-medium text-default">Payment Received</span>
                                        <Badge variant="success" className="text-xs">
                                            Success
                                        </Badge>
                                    </div>
                                    <div className="text-xs text-secondary space-y-0.5">
                                        <div>Mar 10, 2024 at 3:45 PM IST</div>
                                        <div>Payment ID: TXN-2024-03-10-12345</div>
                                        <div>Method: UPI • Google Pay</div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="text-sm font-semibold text-success">₹1,652.00</div>
                                    <Button size="sm" variant="ghost" className="mt-1">
                                        <Download className="size-3.5" />
                                        Invoice
                                    </Button>
                                </div>
                            </div>
                        </div>

                        {/* Payment Entry 2 - Attempt */}
                        <div className="p-3 border border-default rounded-md opacity-60">
                            <div className="flex items-start justify-between mb-2">
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="text-sm font-medium text-default">Payment Attempt</span>
                                        <Badge variant="outline" className="text-xs bg-red-50 text-red-700 border-red-200">
                                            Failed
                                        </Badge>
                                    </div>
                                    <div className="text-xs text-secondary space-y-0.5">
                                        <div>Mar 10, 2024 at 3:42 PM IST</div>
                                        <div>Payment ID: TXN-2024-03-10-12344</div>
                                        <div>Method: Card • Failed due to insufficient funds</div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="text-sm font-semibold text-default">₹1,652.00</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
