/**
 * Represents a validation rule function.
 */
export type Rule<T = any> = (value: T) => string | null;

/**
 * Chainable validator builder.
 */
export type Validator<T = any> = {
    rules: Rule<T>[];
    add: (rule: Rule<T>) => Validator<T>;
    when: (condition: () => boolean, rule: Rule<T>) => Validator<T>;
    build: () => (value: T) => string | null;
};

/**
 * Creates a new validator instance.
 */
export function validator<T = any>(): Validator<T> {
    const rules: Rule<T>[] = [];

    return {
        rules,

        add(rule: Rule<T>): Validator<T> {
            rules.push(rule);
            return this;
        },

        when(condition: () => boolean, rule: Rule<T>): Validator<T> {
            if (condition()) {
                rules.push(rule);
            }
            return this;
        },

        build(): (value: T) => string | null {
            const capturedRules = [...rules];

            return (value: T): string | null => {
                for (const rule of capturedRules) {
                    const error = rule(value);
                    if (error) {
                        return error;
                    }
                }
                return null;
            };
        }
    };
}


/**
 * Combines multiple rules into a single rule function.
 */
export function composeRules<T>(rules: Rule<T>[]) {
    return (value: T): string | null => {
        for (const rule of rules) {
            const error = rule(value);
            if (error) return error;
        }
        return null;
    };
}


/**
 * Replaces placeholders in a message with provided values.
 */
export function formatMessage(message: string, tokens: Record<string, any>): string {
    return message.replace(/{{\s*([a-zA-Z0-9_]+)\s*}}/g, (match, key) => {
        const value = tokens[key];
        return value !== undefined ? String(value) : match;
    });
}