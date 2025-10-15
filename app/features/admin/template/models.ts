export class Variable {
    key: string;
    friendlyName: string;
    sampleValue: string;

    constructor(key: string, friendlyName: string, sampleValue: string) {
        this.key = key;
        this.friendlyName = friendlyName;
        this.sampleValue = sampleValue;
    }
}

export class EmailTemplate {
    id: string;
    name: string;
    template: string; // Default template string with placeholders
    variableOptions: Variable[]; // List of available variables

    constructor(id: string, name: string, template: string, variableOptions: Variable[]) {
        this.id = id;
        this.name = name;
        this.template = template;
        this.variableOptions = variableOptions;
    }
}