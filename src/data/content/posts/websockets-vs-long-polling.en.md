## 1. Introduction.

Contemporary systems, over time, increasingly demand new and diverse embedded technologies and functionalities: multitasking, simultaneous processing, security, scalability, and so on. Within this set of demands, there is also the need for bidirectional communication, allowing data exchange between client and server in real time and with low latency.

For all of this to work, there are sets of rules that make up these functionalities — in software engineering we call these sets of rules “protocols”. In this article we will talk about one of the bidirectional communication protocols and a technique that simulates unavailability to keep an HTTP connection alive. We will also discuss handshakes.

This content came from my reviews of real-time communication.

## 2. What is Long Polling?

In short, Long Polling is a technique that uses the HTTP (HyperText Transfer Protocol) communication protocol. The idea behind the technique is: a client wants to check whether some data on our server has changed. The client would send the request, and the server would return the response only if a specific event occurred on that data — that is, the server keeps the connection open so that the response is only returned when the data changes.

Now, you might ask why such a “technique”. Let's use the same example cited on [StackOverflow](https://pt.stackoverflow.com/questions/254506/o-que-%C3%A9-long-polling):

> “Imagine 1,000 connected users. In 5 seconds, 1,000 requests will be sent to the same *endpoint*. After 5 more seconds, another 1,000, and so on. Depending on the application's architecture, this starts to overload the server. Specifically that *endpoint*.”

Instead of the client sending many unnecessary requests to the API/Endpoint to check for changes, it sends just one and waits for the response.

![Sequence diagram of Long Polling: the client sends Request 1 and the server returns Response 1 only when the data changes; then come Request 2 and Response 2](/images/posts/websockets-vs-long-polling-1.png)

## 3. What are WebSockets?

No, it's not when we create applications with socks. WebSocket emerged to resolve or mitigate the limitations of Long Polling. WebSocket is a bidirectional communication protocol, allowing data transfer between client and server to be continuous and persistent as long as there is a connection. It is also full-duplex, which unlike HTTP (half-duplex) means the server sends and receives data at the same time.

### 3.1 How the initial handshake works.

The initial connection, or initial handshake, as the name suggests, is when communication between client and server is established. The flow works roughly as follows: Client → Server sends an HTTP GET request, requesting an Upgrade to change the communication protocol between them (client and server); Server → Client returns a response, and if it accepts the request, returns status code 101 Switching Protocols and keys (Sec-WebSocket-Key: Accept) that confirm authenticity; after that the connection is established and communication successfully changes to bidirectional.

It's worth noting: the Client is always the one making a request and the Server is always the one responding to it. This means a “client” does not necessarily have to be the end user. For example, serverA making a request to serverB — from serverB's point of view, serverA is its client.

### 3.2 Advantages and Disadvantages:

- Advantages: low latency, fluid communication, ideal for real time.
- Limitations: greater complexity and infrastructure requirements.

![Sequence diagram of WebSockets: connection (connect), continuous Request/Response exchanges between client and server, and disconnection (disconnect)](/images/posts/websockets-vs-long-polling-2.png)

## 4. Conclusion

The overall goal of this short article was to review some fundamental concepts from the Computer Networks course, covering techniques and protocols used in real-time communication. If you want to dive deeper into the concepts covered here, I'm leaving some references, blogs, and materials that can help you, in addition to my GitHub repository that served as the basis for this article:

- https://pt.wikipedia.org/wiki/Handshake
- https://pt.stackoverflow.com/questions/181115/o-que-significa-handshake
- https://en.wikipedia.org/wiki/WebSocket
- https://ably.com/topic/long-polling
- https://www.pubnub.com/guides/long-polling
- https://github.com/FelipeRicardo5/api-payments-sockets
