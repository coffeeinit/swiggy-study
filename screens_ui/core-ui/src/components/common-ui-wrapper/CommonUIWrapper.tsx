// deps
import React, { memo, ReactNode } from "react";

// components
import { CoreLayout } from "@core-ui/components/core-layout";
import { CommonHeader } from "@core-ui/components/common-header";

interface CommonUIWrapperProps {
    content: ReactNode;
    containerCSSClass?: string;
    header: ReactNode;
    headerCSSClass?: string;
    onBack: (e: React.MouseEvent<HTMLButtonElement, MouseEvent>) => void;
    headerExtraContent?: React.ReactElement;
    backButtonLocator?: string;
    containerId?: string;
    isPageScrolled?: boolean;
    isDineoutCartHeader?: boolean;
    isScenesCart?: boolean;
    grayBackground?: boolean;
    isQuickCheckout?: boolean;
}

/**
 * Shared shell for cart / checkout loading & content.
 * Quick Checkout reuses this for CoreLayout + shimmer content during app bootstrap,
 * but hides the BAU CommonHeader — QC owns its own compact header inside the cart UI.
 */
const CommonUIWrapper = React.forwardRef<HTMLDivElement, CommonUIWrapperProps>(
    (props: CommonUIWrapperProps, ref): React.ReactElement => {
        const { isQuickCheckout = false } = props;
        return (
            <CoreLayout>
                <>
                    {/* QC: skip BAU back-header; the flow renders its own header in cart. */}
                    {!isQuickCheckout && (
                        <CoreLayout.Header isDineoutCartHeader={props.isDineoutCartHeader}>
                            <CommonHeader
                                onBack={props.onBack}
                                containerClass={props.headerCSSClass}
                                isVisible={true}
                                backButtonLocator={props.backButtonLocator}
                                grayBackground={props.grayBackground}
                            >
                                {props.header}
                                {props.headerExtraContent}
                            </CommonHeader>
                        </CoreLayout.Header>
                    )}
                    <CoreLayout.Content
                        className={props.containerCSSClass}
                        ref={ref}
                        isDineoutCart={props.isDineoutCartHeader}
                        isScenesCart={props.isScenesCart}
                    >
                        {props.content}
                    </CoreLayout.Content>
                </>
            </CoreLayout>
        );
    },
);

if (__DEV__) CommonUIWrapper.displayName = "CommonUIWrapper";

export default memo(CommonUIWrapper);
