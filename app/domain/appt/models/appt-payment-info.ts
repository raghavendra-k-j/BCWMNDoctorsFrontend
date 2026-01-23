import { z } from "zod";
import { ApptPaymentStatus } from "./appt-payment-status";
import { ApptRefundInfoSchema } from "./appt-refund-info";

/* 
package sentia.aryamba.clinic_mgmt.modules.appointments.entities;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import sentia.aryamba.clinic_mgmt.constants.EntityConst;
import sentia.aryamba.clinic_mgmt.modules.appointments.constants.ApptPaymentConst;
import sentia.aryamba.clinic_mgmt.modules.audit.AuditTrackable;
import sentia.aryamba.clinic_mgmt.modules.audit.AuditUtils;
import sentia.aryamba.clinic_mgmt.modules.audit.AuditValue;
import sentia.aryamba.clinic_mgmt.modules.staffmgmt.models.UserType;
import sentia.aryamba.clinic_mgmt.modules.staffmgmt.models.UserTypeConverter;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;


@Entity
@Table(name = ApptPaymentConst.TBL_APPT_PAYMENT)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ApptPaymentEntity implements AuditTrackable<ApptPaymentEntity>, Cloneable {

    @Id
    @Column(name = ApptPaymentConst.COL_APPT_PAYMENT_ID)
    private Long apptPaymentId;

    @Column(name = ApptPaymentConst.COL_APPT_ID)
    private Long apptId;

    @Column(name = ApptPaymentConst.COL_STATUS)
    @Convert(converter = ApptPaymentStatusConverter.class)
    private ApptPaymentStatus status;

    @Column(name = ApptPaymentConst.COL_TOTAL_AMOUNT, precision = EntityConst.AMOUNT_MAX_PRECISION, scale = EntityConst.AMOUNT_MAX_SCALE)
    private BigDecimal totalAmount;

    @Column(name = ApptPaymentConst.COL_PG_FEE, precision = EntityConst.AMOUNT_MAX_PRECISION, scale = EntityConst.AMOUNT_MAX_SCALE)
    private BigDecimal pgFee;

    @Column(name = ApptPaymentConst.COL_NET_AMOUNT, precision = EntityConst.AMOUNT_MAX_PRECISION, scale = EntityConst.AMOUNT_MAX_SCALE)
    private BigDecimal netAmount;

    @Column(name = ApptPaymentConst.COL_IS_PAYMENT_RECEIVED)
    private Boolean isPaymentReceived;

    @Column(name = ApptPaymentConst.COL_IS_PAYMENT_APPROVED)
    private Boolean isPaymentApproved;

    @Column(name = ApptPaymentConst.COL_IS_PAYMENT_RECEIVED_POST_CANCEL)
    private Boolean isPaymentReceivedPostCancel;

    @Column(name = ApptPaymentConst.COL_PG_ORDER_ID)
    private String pgOrderId;

    @Column(name = ApptPaymentConst.COL_PG_PAYMENT_ID)
    private String pgPaymentId;

    @Column(name = ApptPaymentConst.COL_LAST_PG_SYNCED_AT)
    private LocalDateTime lastPgSyncedAt;

    @Column(name = ApptPaymentConst.COL_NEEDS_HUMAN_REVIEW)
    private Boolean needsHumanReview;

    @Column(name = ApptPaymentConst.COL_HUMAN_REVIEW_REASON)
    @Convert(converter = HumanReviewReasonConverter.class)
    private HumanReviewReason humanReviewReason;


    //#region Audit and Versioning Fields
    @Column(name = EntityConst.COL_CREATED_AT, nullable = false)
    private LocalDateTime createdAt;

    @Column(name = EntityConst.COL_CREATED_BY_USER_TYPE)
    @Convert(converter = UserTypeConverter.class)
    private UserType createdByUserType;

    @Column(name = EntityConst.COL_CREATED_BY)
    private Long createdBy;

    @Column(name = EntityConst.COL_UPDATED_AT, nullable = false)
    private LocalDateTime updatedAt;

    @Column(name = EntityConst.COL_UPDATED_BY_USER_TYPE)
    @Convert(converter = UserTypeConverter.class)
    private UserType updatedByUserType;

    @Column(name = EntityConst.COL_UPDATED_BY)
    private Long updatedBy;

    @Version
    @Column(name = EntityConst.COL_VERSION, nullable = false)
    private Long version;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) createdAt = LocalDateTime.now();
        if (updatedAt == null) updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    @Override
    @JsonIgnore
    public List<AuditValue> getAuditData(ApptPaymentEntity oldEntity) {
        return AuditUtils.compareEntities(oldEntity, this);
    }

    @Override
    @JsonIgnore
    public List<AuditValue> getDeleteAuditData() {
        return AuditUtils.getDeleteAuditData(this);
    }

    @Override
    @JsonIgnore
    public String getAuditRecordId() {
        return apptPaymentId.toString();
    }

    @Override
    @JsonIgnore
    public String getTableName() {
        return ApptPaymentConst.TBL_APPT_PAYMENT;
    }

    @Override
    public ApptPaymentEntity clone() {
        try {
            return (ApptPaymentEntity) super.clone();
        } catch (CloneNotSupportedException e) {
            throw new AssertionError("Clone not supported", e);
        }
    }
    //#endregion

    public String getReceiptId() {
        return this.apptPaymentId.toString();
    }

}
*/

export const ApptPaymentInfoSchema = z.object({
    apptPaymentId: z.coerce.string(),
    apptId: z.coerce.string(),
    status: z.string().transform((v) => ApptPaymentStatus.requireFromValue(v)),
    
    totalAmount: z.number(),
    pgFee: z.number().nullable(),
    netAmount: z.number().nullable(),

    isPaymentReceived: z.boolean(),
    isPaymentApproved: z.boolean().nullable(),
    isPaymentReceivedPostCancel: z.boolean(),
    

    pgOrderId: z.string().nullable(),
    pgPaymentId: z.string().nullable(),

    updatedAt: z.coerce.date(),
    refundInfo: ApptRefundInfoSchema.nullable(),
});

export type ApptPaymentInfo = z.infer<typeof ApptPaymentInfoSchema>;
