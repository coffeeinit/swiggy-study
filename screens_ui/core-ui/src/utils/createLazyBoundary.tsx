import React, { ComponentType, ReactElement, ReactNode, Suspense, lazy } from "react";
import { retryLoadableFn } from "./LoadableRetry";

const IS_SERVER = typeof window === "undefined";

type LazyBoundaryFallback = ReactElement | null;
type LazyBoundaryErrorFallback<P> = LazyBoundaryFallback | ((error: Error, props: P) => LazyBoundaryFallback);

interface LazyBoundaryErrorBoundaryProps<P> {
    children: ReactNode;
    errorFallback: LazyBoundaryErrorFallback<P>;
    ownerProps: P;
}

class LazyBoundaryErrorBoundary<P> extends React.Component<
    LazyBoundaryErrorBoundaryProps<P>,
    { error: Error | null }
> {
    state: { error: Error | null } = { error: null };

    static getDerivedStateFromError(error: Error): { error: Error } {
        return { error };
    }

    render(): ReactNode {
        const { error } = this.state;
        const { errorFallback, ownerProps } = this.props;

        if (error) {
            if (typeof errorFallback === "function") {
                return errorFallback(error, ownerProps);
            }
            return errorFallback;
        }

        return this.props.children;
    }
}

// Wraps a dynamic `import()` loader into a component that:
//   - server-renders the fallback directly (React 16 renderToNodeStream
//     throws on Suspense/React.lazy, so we must bail on SSR)
//   - client-renders via React.lazy + Suspense with the same fallback
//   - retries transient chunk-fetch failures via retryLoadableFn
//   - optionally handles permanent loader/render failures with a local fallback
//
// Usage:
//   const Foo = createLazyBoundary<FooProps>(
//       () => import(/* webpackChunkName: "payment_main" */ "./Foo")
//           .then(m => ({ default: m.default })),
//       <FooShimmer />,
//   );
//
// The loader's `default` is typed as `ComponentType<any>` rather than
// `ComponentType<P>`. Constraining the loader on P trips TS 3.9 inference for
// plain function components: ComponentType is class|function and the class
// branch's `getDerivedStateFromProps` is contravariant in props, so TS infers a
// union with `P = never` and the build fails. Result props come from the
// explicit generic at the call site instead; default is `any` so callers that
// omit it still typecheck.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function createLazyBoundary<P = any>(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    loader: () => Promise<{ default: ComponentType<any> }>,
    fallback: LazyBoundaryFallback = null,
    errorFallback?: LazyBoundaryErrorFallback<P>,
): ComponentType<P> {
    const Lazy = lazy(() => retryLoadableFn(loader)) as unknown as ComponentType<P>;
    return function LazyBoundary(props: P): ReactElement | null {
        if (IS_SERVER) {
            return fallback;
        }

        const content = (
            <Suspense fallback={fallback}>
                {/* Cast: TS can't relate generic `P` to JSX's `IntrinsicAttributes & P & { children? }`. */}
                <Lazy {...(props as P & { children?: ReactNode })} />
            </Suspense>
        );

        if (errorFallback === undefined) {
            return content;
        }

        return (
            <LazyBoundaryErrorBoundary errorFallback={errorFallback} ownerProps={props}>
                {content}
            </LazyBoundaryErrorBoundary>
        );
    };
}
