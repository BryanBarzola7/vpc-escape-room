# VPC Escape Room

[Play the five incidents](https://bryanbarzola7.github.io/vpc-escape-room/)

A private instance needs to reach a service. Find the first broken gate, repair the configuration and trace the packet again. The cases cover Internet versus NAT gateways, local routing, stateful security groups, stateless network ACLs, longest-prefix matching and a failed NAT uplink.

The model uses fictional addresses. IPv4 route lookup selects the most specific matching prefix, including a blackhole. The security group and ACL decisions are simplified booleans, not an AWS reachability analyzer or real firewall policy parser. The Internet gateway requires a public IPv4 mapping in this example; the private source needs the healthy NAT path for external traffic.

Open `index.html` locally. Run `node --test test.js` with Node.js 20+. No cloud account or live network traffic.
