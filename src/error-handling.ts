interface Order {
    productId: string;
    quantity: number;
    price: number;
}

class ValidationError extends Error {
    constructor(message: string) {
        super(message);
        this.name = 'ValidationError';
    }
}

class PaymentError extends Error {
    constructor(message: string) {
        super(message);
        this.name = 'PaymentError';
    }
}

function processOrder(order: Order){
    if (order.quantity < 1){
        throw new ValidationError('Quantity must be greater than 0');
    }

    if (order.price < 0) {
        throw new PaymentError('Price must be a positive number');
    }
    console.log('Order was processed successfully');
    
}