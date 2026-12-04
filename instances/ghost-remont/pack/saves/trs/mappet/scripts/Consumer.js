//Сделал тему, но не включил в либу неписей :)
const Consumer = (function() {
    function Consumer(consumer) {
        this.consumer = consumer;
    }
    
    Consumer.prototype.isFunction = function() {
        return typeof this.consumer == "function";
    };
    
    Consumer.prototype.execute = function(args) {
        if (this.isFunction()) {
            this.consumer(args);
        } else {
            let split = this.consumer.split("#");
        
            args[0].executeScript(split[0] + ".js", split[1]);
        }
    };
    
    return Consumer;
})();

function consumer(func) {
    return new Consumer(func);
}